import User from "../models/User.js";
import Property from "../models/Property.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listSavedProperties = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "savedProperties",
    match: {
      listingStatus: "published",
      "units.availableUnits": { $gt: 0 },
    },
    populate: [
      { path: "owner", select: "name verificationStatus" },
      { path: "manager", select: "name verificationStatus" },
    ],
  });
  res.json({ properties: user?.savedProperties || [] });
});

export const saveProperty = asyncHandler(async (req, res) => {
  const property = await Property.findOne({
    _id: req.params.propertyId,
    listingStatus: "published",
    "units.availableUnits": { $gt: 0 },
  }).select("_id");
  if (!property) throw new ApiError(404, "Available property not found");
  await User.updateOne(
    { _id: req.user._id },
    { $addToSet: { savedProperties: property._id } },
  );
  res.json({ saved: true, propertyId: property._id });
});

export const removeSavedProperty = asyncHandler(async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $pull: { savedProperties: req.params.propertyId } },
  );
  res.json({ saved: false, propertyId: req.params.propertyId });
});
