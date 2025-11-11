// src/utils/redis.ts
import * as RedisModule from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// 👇 force TypeScript to treat the default export as a class constructor
const Redis = (RedisModule as unknown as { default: new (...args: any[]) => RedisModule.Redis }).default;

export const redis = new Redis(REDIS_URL);

redis.on("connect", () => console.log("✅ Connected to Redis"));
redis.on("error", (err: Error) => console.error("❌ Redis error:", err));
