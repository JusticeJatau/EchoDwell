import crypto from "node:crypto";

export const isBackblazeConfigured = () => Boolean(
  process.env.B2_ENDPOINT && process.env.B2_REGION &&
  process.env.B2_KEY_ID && process.env.B2_APPLICATION_KEY &&
  process.env.B2_BUCKET_NAME
);
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const hmac = (key, value, encoding) => crypto.createHmac("sha256", key).update(value).digest(encoding);
const awsEncode = (value) => encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
  `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

function signingKey(date) {
  const dateKey = hmac(`AWS4${process.env.B2_APPLICATION_KEY}`, date);
  const regionKey = hmac(dateKey, process.env.B2_REGION);
  const serviceKey = hmac(regionKey, "s3");
  return hmac(serviceKey, "aws4_request");
}

function objectUrl(key) {
  const endpoint = new URL(process.env.B2_ENDPOINT);
  const path = `/${awsEncode(process.env.B2_BUCKET_NAME)}/${key.split("/").map(awsEncode).join("/")}`;
  return { endpoint, path, host: endpoint.host, url: `${endpoint.origin}${path}` };
}

function signingTime() {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { amzDate, date: amzDate.slice(0, 8) };
}

const extensionForType = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

async function uploadPrivateObject(buffer, contentType, key) {
  if (!isBackblazeConfigured()) throw new Error("Backblaze B2 storage is not configured");
  const { path, host, url } = objectUrl(key);
  const { amzDate, date } = signingTime();
  const payloadHash = sha256(buffer);
  const scope = `${date}/${process.env.B2_REGION}/s3/aws4_request`;
  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", path, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const signature = hmac(signingKey(date), stringToSign, "hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${process.env.B2_KEY_ID}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    },
    body: buffer,
  });
  if (!response.ok) throw new Error(`Backblaze upload failed with status ${response.status}`);
  return { key };
}

export async function uploadPrivateImage(buffer, contentType, ownerId) {
  const extension = extensionForType[contentType] || "jpg";
  const key = `properties/${ownerId}/${crypto.randomUUID()}.${extension}`;
  return uploadPrivateObject(buffer, contentType, key);
}

export async function uploadPrivateVerificationDocument(buffer, contentType, organizationId) {
  const extension = extensionForType[contentType] || "pdf";
  const key = `verification/${organizationId}/${crypto.randomUUID()}.${extension}`;
  return uploadPrivateObject(buffer, contentType, key);
}

export async function createPrivateReadUrl(key, expiresIn = 900) {
  if (!isBackblazeConfigured()) throw new Error("Backblaze B2 storage is not configured");
  if (!key || (!key.startsWith("properties/") && !key.startsWith("verification/")))
    throw new Error("Invalid media object key");
  const { path, host, url } = objectUrl(key);
  const { amzDate, date } = signingTime();
  const scope = `${date}/${process.env.B2_REGION}/s3/aws4_request`;
  const params = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${process.env.B2_KEY_ID}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(Math.min(Math.max(Number(expiresIn) || 900, 1), 604800)),
    "X-Amz-SignedHeaders": "host",
  };
  const canonicalQuery = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([keyName, value]) => `${awsEncode(keyName)}=${awsEncode(value)}`)
    .join("&");
  const canonicalRequest = ["GET", path, canonicalQuery, `host:${host}\n`, "host", "UNSIGNED-PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const signature = hmac(signingKey(date), stringToSign, "hex");
  return `${url}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}
