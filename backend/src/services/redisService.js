function getConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function command(...args) {
  const config = getConfig();
  if (!config) return null;
  const response = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new Error(`Upstash Redis returned ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error);
  return payload.result;
}

export async function cacheGet(key) {
  if (!getConfig()) return null;
  try {
    const value = await command("GET", key);
    if (typeof value !== "string") return value;
    try { return JSON.parse(value); } catch { return value; }
  } catch (error) {
    console.warn("Redis read skipped:", error.message);
    return null;
  }
}

export async function cacheSet(key, value, ttlSeconds = 120) {
  if (!getConfig()) return;
  try { await command("SET", key, JSON.stringify(value), "EX", String(ttlSeconds)); }
  catch (error) { console.warn("Redis write skipped:", error.message); }
}

export async function cacheDeleteByPrefix(prefix) {
  if (!getConfig()) return;
  try {
    let cursor = "0";
    do {
      const result = await command("SCAN", cursor, "MATCH", `${prefix}*`, "COUNT", "100");
      cursor = String(result?.[0] ?? "0");
      const keys = result?.[1] || [];
      if (keys.length) await command("DEL", ...keys);
    } while (cursor !== "0");
  } catch (error) {
    console.warn("Redis invalidation skipped:", error.message);
  }
}

export const redisEnabled = () => Boolean(getConfig());
