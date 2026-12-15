import { cacheGet, cacheSet } from "../services/redisService.js";

export function redisCache(prefix, ttlSeconds = 90) {
  return async (req, res, next) => {
    if (req.method !== "GET") return next();
    const key = `http:${prefix}:${req.originalUrl}`;
    const cached = await cacheGet(key);
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cacheSet(key, body, ttlSeconds).catch(() => {});
        res.set("X-Cache", "MISS");
      }
      return originalJson(body);
    };
    next();
  };
}
