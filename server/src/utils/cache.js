"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cache = void 0;
exports.cacheMiddleware = cacheMiddleware;
const node_cache_1 = __importDefault(require("node-cache"));
// initialize cache: default TTL 30 s, check expired keys every 5 s
exports.cache = new node_cache_1.default({ stdTTL: 30, checkperiod: 5 });
/**
 * Express middleware generator for simple caching.
 * @param key cache key (string)
 * @param ttlSeconds time-to-live in seconds
 */
function cacheMiddleware(key, ttlSeconds = 30) {
    return (req, res, next) => {
        const hit = exports.cache.get(key);
        if (hit) {
            // if data already cached, return it
            return res.json(hit);
        }
        // otherwise intercept response
        const originalJson = res.json.bind(res);
        res.json = (body) => {
            exports.cache.set(key, body, ttlSeconds);
            return originalJson(body);
        };
        next();
    };
}
