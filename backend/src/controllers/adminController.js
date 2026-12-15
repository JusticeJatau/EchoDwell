import PlatformSetting from "../models/PlatformSetting.js";
import Organization from "../models/Organization.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import Payment from "../models/Payment.js";
import AuditLog from "../models/AuditLog.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { cacheDeleteByPrefix } from "../services/redisService.js";

const log = (req, action, targetType, targetId, details) =>
  AuditLog.create({
    actor: req.user._id,
    action,
    targetType,
    targetId,
    details,
    ip: req.ip,
  });

export const dashboard = asyncHandler(async (_req, res) => {
  const [users, organizations, properties, pendingListings, revenue] =
    await Promise.all([
      User.countDocuments(),
      Organization.countDocuments(),
      Property.countDocuments({ listingStatus: "published" }),
      Property.countDocuments({ listingStatus: "pending_review" }),
      Payment.aggregate([
        { $match: { status: "successful" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);
  res.json({
    stats: {
      users,
      organizations,
      properties,
      pendingListings,
      revenue: revenue[0]?.total || 0,
    },
  });
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await PlatformSetting.findOneAndUpdate(
    { key: "main" },
    { $setOnInsert: { key: "main" } },
    { upsert: true, new: true },
  );
  res.json({ settings });
});
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await PlatformSetting.findOneAndUpdate(
    { key: "main" },
    {
      $set: {
        pricing: req.body.pricing,
        gracePeriodDays: req.body.gracePeriodDays,
        currency: req.body.currency || "NGN",
      },
    },
    { new: true, runValidators: true, upsert: true },
  );
  await log(req, "settings.updated", "PlatformSetting", settings._id, req.body);
  res.json({ settings });
});

export const reviewOrganization = asyncHandler(async (req, res) => {
  const organization = await Organization.findById(req.params.id);
  if (!organization) throw new ApiError(404, "Organization not found");
  if (!["approve", "reject"].includes(req.body.decision))
    throw new ApiError(400, "Choose approve or reject");
  const approved = req.body.decision === "approve";
  if (approved && !organization.documents?.length)
    throw new ApiError(409, "Upload and review verification documents before approval");
  organization.verificationStatus = approved ? "approved" : "rejected";
  organization.documents.forEach((document) => {
    document.status = approved ? "approved" : "rejected";
  });
  if (approved && organization.subscription.status === "pending_verification")
    organization.subscription.status = "active";
  await organization.save();
  await User.updateOne(
    { _id: organization.owner },
    { verificationStatus: organization.verificationStatus },
  );
  await log(
    req,
    `organization.${organization.verificationStatus}`,
    "Organization",
    organization._id,
    { reason: req.body.reason },
  );
  res.json({ organization });
});

export const reviewProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).populate("organization");
  if (!property) throw new ApiError(404, "Property not found");
  const approved = req.body.decision === "approve";
  if (approved && property.organization?.verificationStatus !== "approved")
    throw new ApiError(409, "The property owner's account must be verified first");
  if (
    approved &&
    !["active", "grace_period"].includes(property.organization?.subscription?.status)
  )
    throw new ApiError(409, "The property owner's membership must be active before approval");
  property.listingStatus = approved ? "published" : "rejected";
  property.rejectionReason = approved ? undefined : req.body.reason;
  property.lastConfirmedAvailableAt = approved
    ? new Date()
    : property.lastConfirmedAvailableAt;
  await property.save();
  await Promise.all([cacheDeleteByPrefix("http:properties:"), cacheDeleteByPrefix("http:property-detail:")]);
  await log(
    req,
    `property.${property.listingStatus}`,
    "Property",
    property._id,
    { reason: req.body.reason },
  );
  res.json({ property });
});

export const listOrganizations = asyncHandler(async (req, res) => {
  const organizations = await Organization.find()
    .populate("owner", "name email phone status")
    .sort({ createdAt: -1 });
  res.json({ organizations });
});
export const listPendingProperties = asyncHandler(async (_req, res) => {
  const properties = await Property.find({
    listingStatus: "pending_review",
  }).populate("owner", "name email");
  res.json({ properties });
});


export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search?.trim()) {
    const search = req.query.search.trim();
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email phone role status verificationStatus organization createdAt lastLoginAt")
      .populate("organization", "name type")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ users, total, page, pages: Math.ceil(total / limit) });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const allowed = ["active", "restricted", "suspended"];
  if (!allowed.includes(req.body.status))
    throw new ApiError(400, "Choose a valid account status");
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  if (user.role === "platform_admin" || user._id.equals(req.user._id))
    throw new ApiError(403, "You cannot change this administrator account");
  user.status = req.body.status;
  await user.save();
  await log(req, `user.${user.status}`, "User", user._id, {
    reason: req.body.reason || "",
  });
  res.json({ user: user.toSafeObject() });
});

export const listPayments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const filter = {};
  if (["pending", "successful", "failed"].includes(req.query.status))
    filter.status = req.query.status;
  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .select("-paystackData")
      .populate("user", "name email")
      .populate("organization", "name type")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);
  res.json({ payments, total, page, pages: Math.ceil(total / limit) });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const logs = await AuditLog.find()
    .populate("actor", "name email")
    .sort({ createdAt: -1 })
    .limit(limit);
  res.json({ logs });
});
