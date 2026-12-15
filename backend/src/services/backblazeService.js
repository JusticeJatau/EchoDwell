import crypto from "node:crypto";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const configured = () => Boolean(
  process.env.B2_ENDPOINT && process.env.B2_REGION &&
  process.env.B2_KEY_ID && process.env.B2_APPLICATION_KEY &&
  process.env.B2_BUCKET_NAME
);
let client;
function getClient() {
  if (!configured()) throw new Error("Backblaze B2 storage is not configured");
  if (!client) client = new S3Client({
    endpoint: process.env.B2_ENDPOINT,
    region: process.env.B2_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.B2_KEY_ID,
      secretAccessKey: process.env.B2_APPLICATION_KEY,
    },
  });
  return client;
}

export async function uploadPrivateImage(buffer, contentType, ownerId) {
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const key = `properties/${ownerId}/${crypto.randomUUID()}.${extension}`;
  await getClient().send(new PutObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: "private, max-age=300",
  }));
  return { key };
}

export async function createPrivateReadUrl(key, expiresIn = 900) {
  if (!key || !key.startsWith("properties/")) throw new Error("Invalid property image key");
  return getSignedUrl(getClient(), new GetObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: key,
  }), { expiresIn });
}
