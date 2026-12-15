import Inspection from "../models/Inspection.js";
import Property from "../models/Property.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const requestInspection = asyncHandler(async (req, res) => {
  if (req.user.role !== "seeker")
    throw new ApiError(403, "Only house seekers can request an inspection");
  const property = await Property.findOne({
    _id: req.body.propertyId,
    listingStatus: "published",
    units: { $elemMatch: { _id: req.body.unitId, availableUnits: { $gt: 0 } } },
  });
  if (!property) throw new ApiError(404, "Available property unit not found");
  const scheduledFor = new Date(req.body.scheduledFor);
  if (!Number.isFinite(scheduledFor.getTime()) || scheduledFor <= new Date())
    throw new ApiError(400, "Choose a future inspection time");
  const duplicate = await Inspection.exists({
    property: property._id,
    unit: req.body.unitId,
    seeker: req.user._id,
    status: { $in: ["pending", "counter_proposed", "confirmed"] },
  });
  if (duplicate)
    throw new ApiError(
      409,
      "You already have an active inspection request for this unit",
    );
  const inspection = await Inspection.create({
    property: property._id,
    unit: req.body.unitId,
    seeker: req.user._id,
    owner: property.owner,
    assignedAgent:
      property.manager && !property.manager.equals(property.owner)
        ? property.manager
        : undefined,
    proposedBy: req.user._id,
    scheduledFor,
    note: req.body.note,
  });
  res.status(201).json({ inspection });
});
export const listInspections = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === "seeker"
      ? { seeker: req.user._id }
      : { $or: [{ owner: req.user._id }, { assignedAgent: req.user._id }] };
  const inspections = await Inspection.find(filter)
    .populate("property", "title slug location")
    .populate("seeker owner assignedAgent", "name email")
    .sort({ scheduledFor: 1 });
  res.json({ inspections });
});
export const updateInspection = asyncHandler(async (req, res) => {
  const inspection = await Inspection.findOne({
    _id: req.params.id,
    $or: [
      { seeker: req.user._id },
      { owner: req.user._id },
      { assignedAgent: req.user._id },
    ],
  });
  if (!inspection) throw new ApiError(404, "Inspection not found");

  const isSeeker = inspection.seeker.equals(req.user._id);
  const isManager =
    inspection.owner.equals(req.user._id) ||
    Boolean(inspection.assignedAgent?.equals(req.user._id));
  const nextStatus = req.body.status;

  if (["completed", "cancelled", "no_show"].includes(inspection.status))
    throw new ApiError(409, "This inspection is already closed");

  if (nextStatus === "cancelled") {
    inspection.status = "cancelled";
  } else if (nextStatus === "counter_proposed") {
    if (!req.body.scheduledFor)
      throw new ApiError(400, "Choose a new inspection date and time");
    const date = new Date(req.body.scheduledFor);
    if (!Number.isFinite(date.getTime()) || date <= new Date())
      throw new ApiError(400, "Choose a future inspection time");
    inspection.scheduledFor = date;
    inspection.proposedBy = req.user._id;
    inspection.status = "counter_proposed";
  } else if (nextStatus === "confirmed") {
    if (!["pending", "counter_proposed"].includes(inspection.status))
      throw new ApiError(409, "This inspection cannot be confirmed now");
    if (inspection.status === "pending" && !isManager)
      throw new ApiError(403, "Only the property manager can confirm this request");
    if (
      inspection.status === "counter_proposed" &&
      inspection.proposedBy.equals(req.user._id)
    )
      throw new ApiError(403, "The other participant must confirm the proposed time");
    inspection.status = "confirmed";
  } else if (nextStatus === "completed") {
    if (inspection.status !== "confirmed")
      throw new ApiError(409, "Only a confirmed inspection can be marked complete");
    if (isSeeker) inspection.seekerConfirmedCompletion = true;
    if (isManager) inspection.managerConfirmedCompletion = true;
    if (
      inspection.seekerConfirmedCompletion &&
      inspection.managerConfirmedCompletion
    ) {
      inspection.status = "completed";
    }
  } else if (nextStatus === "no_show") {
    if (!isManager)
      throw new ApiError(403, "Only the property manager can report a no-show");
    if (inspection.status !== "confirmed" || inspection.scheduledFor > new Date())
      throw new ApiError(409, "A no-show can only be recorded after the confirmed visit time");
    inspection.status = "no_show";
  } else {
    throw new ApiError(400, "Invalid inspection action");
  }

  await inspection.save();
  res.json({ inspection });
});
