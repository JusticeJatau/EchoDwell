import { createPrivateReadUrl } from "../services/backblazeService.js";
import { cacheGet, cacheSet } from "../services/redisService.js";

async function signMedia(value) {
  if (Array.isArray(value)) return Promise.all(value.map(signMedia));
  if (!value || typeof value !== "object") return value;
  if (value instanceof Date || value._bsontype) return value;
  if (typeof value.toObject === "function") value = value.toObject();
  if (Object.getPrototypeOf(value) !== Object.prototype) return value;
  const result = { ...value };
  if (
    typeof result.key === "string" &&
    (result.key.startsWith("properties/") || result.key.startsWith("verification/"))
  ) {
    const cacheKey = `b2:signed:${result.key}`;
    let url = await cacheGet(cacheKey);
    if (!url) {
      url = await createPrivateReadUrl(result.key, 900);
      await cacheSet(cacheKey, url, 780);
    }
    result.url = url;
  }
  for (const [key, child] of Object.entries(result)) {
    if (key !== "url" && child && typeof child === "object") result[key] = await signMedia(child);
  }
  return result;
}

export function signedMedia(_req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    Promise.resolve(signMedia(body))
      .then((signed) => originalJson(signed))
      .catch(next);
    return res;
  };
  next();
}
