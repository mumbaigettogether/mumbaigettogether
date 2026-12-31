import Redis from "ioredis";

declare global {
  var mgtRedis: Redis | undefined;
}

export function getRedis() {
  if (globalThis.mgtRedis && globalThis.mgtRedis.status !== "end") return globalThis.mgtRedis;
  const url = process.env.REDIS_URL;
  if (!url || !/^rediss?:\/\//.test(url)) throw new Error("Invalid Redis configuration");
  const client = new Redis(url, {
    lazyConnect: true,
    connectTimeout: 5000,
    commandTimeout: 8000,
    maxRetriesPerRequest: 1,
    retryStrategy: attempt => attempt > 2 ? null : 300 * attempt,
  });
  client.on("error", () => console.error("Redis connection failed"));
  globalThis.mgtRedis = client;
  return client;
}
