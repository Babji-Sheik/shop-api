import { redis } from "./redis.js";

export function redisCache(key: string, ttlSeconds = 30) {
  return async (req: any, res: any, next: any) => {
    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      const originalJson = res.json.bind(res);
      res.json = (body: any) => {
        redis.setex(key, ttlSeconds, JSON.stringify(body));
        return originalJson(body);
      };
      next();
    } catch (err) {
      console.error("Redis cache error:", err);
      next();
    }
  };
}
