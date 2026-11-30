import Redis from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.redisUrl, {
  connectTimeout: 2000,
  commandTimeout: 2000,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,

  retryStrategy(times) {
    return Math.min(times * 200, 2000);
  }
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

redis.on("ready", () => {
  console.log("Redis connected successfully");
});