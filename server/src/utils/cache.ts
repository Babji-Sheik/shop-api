import NodeCache from "node-cache";

// initialize cache: default TTL 30 s, check expired keys every 5 s
export const cache = new NodeCache({ stdTTL: 30, checkperiod: 5 });

/**
 * Express middleware generator for simple caching.
 * @param key cache key (string)
 * @param ttlSeconds time-to-live in seconds
 */
export function cacheMiddleware(key: string, ttlSeconds = 30) {
  return (req: any, res: any, next: any) => {
    const hit = cache.get(key);
    if (hit) {
      // if data already cached, return it
      return res.json(hit);
    }
    // otherwise intercept response
    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      cache.set(key, body, ttlSeconds);
      return originalJson(body);
    };
    next();
  };
}
