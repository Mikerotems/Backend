const { createClient } = require("redis");
const logger = require("../utils/logger");

// Lightweight in-memory fallback when Redis is not installed
const memoryStore = new Map();

const memoryCache = {
  async get(key) {
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value;
  },
  async set(key, value, options = {}) {
    const expiresAt = options.EX ? Date.now() + options.EX * 1000 : null;
    memoryStore.set(key, { value, expiresAt });
    return "OK";
  },
  async del(key) {
    memoryStore.delete(key);
    return 1;
  },
};

let activeCache = memoryCache;

if (process.env.REDIS_URL && process.env.REDIS_URL.trim() !== "") {
  const redisClient = createClient({ url: process.env.REDIS_URL });

  redisClient.on("error", (err) => {
    logger.warn("Redis unavailable, falling back to in-memory cache:", err.message);
    activeCache = memoryCache;
  });

  redisClient.on("connect", () => {
    logger.info("Connected to Redis");
    activeCache = redisClient;
  });

  redisClient.connect().catch(() => {
    activeCache = memoryCache;
  });
} else {
  logger.info("REDIS_URL not set — running with in-memory cache (no Docker required)");
}

module.exports = {
  get: (key) => activeCache.get(key),
  set: (key, val, opts) => activeCache.set(key, val, opts),
  del: (key) => activeCache.del(key),
};