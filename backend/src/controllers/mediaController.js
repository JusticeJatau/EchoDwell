import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Organization from "../models/Organization.js";
import User from "../models/User.js";
import {
  isBackblazeConfigured,
  uploadPrivateImage,
  uploadPrivateVerificationDocument,
  createPrivateReadUrl,
} from "../services/backblazeService.js";

export const uploadPropertyImage = asyncHandler(async (req, res) => {
  const dataUrl = req.body.dataUrl;
  const match = typeof dataUrl === "string"
    ? dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,/)
    : null;
  if (!match) throw new ApiError(400, "Choose a JPG, PNG or WebP image");
  if (dataUrl.length > 7 * 1024 * 1024) throw new ApiError(413, "Image must be 5 MB or smaller");
  const buffer = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  if (buffer.length > 5 * 1024 * 1024) throw new ApiError(413, "Image must be 5 MB or smaller");
  if (!isBackblazeConfigured())
    throw new ApiError(503, "Backblaze B2 storage is not configured");
  const image = await uploadPrivateImage(buffer, match[1], req.user._id.toString());
  const url = await createPrivateReadUrl(image.key, 900);
  res.status(201).json({ image: { ...image, url, type: "image" } });
});

export const uploadVerificationDocument = asyncHandler(async (req, res) => {
  const dataUrl = req.body.dataUrl;
  const match = typeof dataUrl === "string"
    ? dataUrl.match(/^data:(application\/pdf|image\/(?:jpeg|png|webp));base64,/)
    : null;
  if (!match) throw new ApiError(400, "Choose a PDF, JPG, PNG or WebP document");
  if (dataUrl.length > 7 * 1024 * 1024) throw new ApiError(413, "Document must be 5 MB or smaller");
  const buffer = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  if (buffer.length > 5 * 1024 * 1024) throw new ApiError(413, "Document must be 5 MB or smaller");
  if (!req.user.organization) throw new ApiError(404, "Organization not found");
  const organization = await Organization.findById(req.user.organization);
  if (!organization) throw new ApiError(404, "Organization not found");
  if (organization.documents.length >= 10) throw new ApiError(400, "You can upload up to 10 verification documents");
  if (!isBackblazeConfigured())
    throw new ApiError(503, "Backblaze B2 storage is not configured");
  const isPdf = match[1] === "application/pdf";
  const uploaded = await uploadPrivateVerificationDocument(
    buffer,
    match[1],
    organization._id.toString(),
  );
  const url = await createPrivateReadUrl(uploaded.key, 900);
  organization.documents.push({
    name: String(req.body.name || (isPdf ? "Verification document.pdf" : "Verification document")).slice(0, 120),
    key: uploaded.key,
    url,
    status: "pending",
  });
  organization.verificationStatus = "pending";
  await organization.save();
  await User.updateOne({ _id: organization.owner }, { verificationStatus: "pending" });
  res.status(201).json({
    document: organization.documents.at(-1),
    verificationStatus: organization.verificationStatus,
  });
});
