const { getRedisClient } = require('../config/redis');
const logger = require('../config/logger');

/**
 * Generic caching middleware using Redis
 * @param {number} duration - Cache duration in seconds
 */
const cache = (duration) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const client = getRedisClient();
    if (!client) {
      logger.warn('Redis client not available, skipping cache');
      return next();
    }

    const key = `cache:${req.user ? req.user._id : 'public'}:${req.originalUrl || req.url}`;

    try {
      const cachedData = await client.get(key);

      if (cachedData) {
        logger.info(`Cache hit for key: ${key}`);
        res.setHeader('X-Cache', 'HIT');
        return res.status(200).json(JSON.parse(cachedData));
      }

      // If not cached, override res.send to store response in Redis
      res.originalJson = res.json;
      res.json = (body) => {
        if (res.statusCode === 200) {
          client.setEx(key, duration, JSON.stringify(body))
            .catch(err => logger.error(`Redis set error: ${err.message}`));
        }
        res.setHeader('X-Cache', 'MISS');
        return res.originalJson(body);
      };

      next();
    } catch (error) {
      logger.error(`Cache middleware error: ${error.message}`);
      next();
    }
  };
};

/**
 * Utility to clear cache for a specific user
 * @param {string} userId 
 * @param {string} pattern - Optional pattern to match
 */
const clearUserCache = async (userId, pattern = '*') => {
  const client = getRedisClient();
  if (!client) return;

  try {
    const keys = await client.keys(`cache:${userId}:${pattern}`);
    if (keys.length > 0) {
      await client.del(keys);
      logger.info(`Cleared ${keys.length} cache keys for user ${userId}`);
    }
  } catch (error) {
    logger.error(`Error clearing cache: ${error.message}`);
  }
};

module.exports = { cache, clearUserCache };
