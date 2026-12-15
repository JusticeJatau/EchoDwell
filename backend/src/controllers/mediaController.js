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
