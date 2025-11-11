"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisCache = redisCache;
const redis_1 = require("./redis");
function redisCache(key, ttlSeconds = 30) {
    return async (req, res, next) => {
        try {
            const cached = await redis_1.redis.get(key);
            if (cached) {
                return res.json(JSON.parse(cached));
            }
            const originalJson = res.json.bind(res);
            res.json = (body) => {
                redis_1.redis.setex(key, ttlSeconds, JSON.stringify(body));
                return originalJson(body);
            };
            next();
        }
        catch (err) {
            console.error("Redis cache error:", err);
            next();
        }
    };
}
