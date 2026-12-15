import cloudinary from "../config/cloudinary.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const uploadPropertyImage = asyncHandler(async (req, res) => {
  const dataUrl = req.body.dataUrl;
  if (typeof dataUrl !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl))
    throw new ApiError(400, "Choose a JPG, PNG or WebP image");
  if (dataUrl.length > 7 * 1024 * 1024)
    throw new ApiError(413, "Image must be 5 MB or smaller");
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  )
    throw new ApiError(503, "Image uploads are not configured yet");

  const uploaded = await cloudinary.uploader.upload(dataUrl, {
    folder: "echodwell/properties",
    resource_type: "image",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  });
  res.status(201).json({
    image: {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      width: uploaded.width,
      height: uploaded.height,
    },
  });
});


import Organization from "../models/Organization.js";
import User from "../models/User.js";

export const uploadVerificationDocument = asyncHandler(async (req, res) => {
  const dataUrl = req.body.dataUrl;
  const match = typeof dataUrl === "string"
    ? dataUrl.match(/^data:(application\/pdf|image\/(?:jpeg|png));base64,/)
    : null;
  if (!match)
    throw new ApiError(400, "Choose a PDF, JPG or PNG document");
  if (dataUrl.length > 14 * 1024 * 1024)
    throw new ApiError(413, "Document must be 10 MB or smaller");
  if (!req.user.organization)
    throw new ApiError(404, "Organization not found");

  const organization = await Organization.findById(req.user.organization);
  if (!organization) throw new ApiError(404, "Organization not found");
  if (organization.documents.length >= 10)
    throw new ApiError(400, "You can upload up to 10 verification documents");

  const isPdf = match[1] === "application/pdf";
  const uploaded = await cloudinary.uploader.upload(dataUrl, {
    folder: "echodwell/verification",
    resource_type: isPdf ? "raw" : "image",
  });
  organization.documents.push({
    name: String(req.body.name || (isPdf ? "Verification document.pdf" : "Verification document")).slice(0, 120),
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    status: "pending",
  });
  organization.verificationStatus = "pending";
  await organization.save();
  await User.updateOne(
    { _id: organization.owner },
    { verificationStatus: "pending" },
  );
  res.status(201).json({
    document: organization.documents.at(-1),
    verificationStatus: organization.verificationStatus,
  });
});
