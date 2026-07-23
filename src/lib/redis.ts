import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

// Singleton pattern to avoid opening multiple connections during hot reloading in development
const globalForRedis = globalThis as unknown as { redis?: Redis };

export const redis = globalForRedis.redis || new Redis(redisUrl);

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}
