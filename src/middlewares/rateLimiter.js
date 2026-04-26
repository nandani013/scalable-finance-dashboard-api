const { getRedisClient } = require('../config/redis');

const rateLimiter = async (req, res, next) => {
  const fs = require('fs');
  const logPath = '/Users/nandanisingh/scalable-finance-dashboard-api/debug.log';
  fs.appendFileSync(logPath, `Rate limit check for: ${req.originalUrl}\n`);
  try {
    const redisClient = getRedisClient();
    
    // If Redis is not connected yet or fails, we fail open so we don't break the application
    if (!redisClient || !redisClient.isReady) {
      return next();
    }

    // Identify user based on authenticated ID or fallback to IP Address
    const identifier = req.user ? req.user.toString() : (req.headers['x-forwarded-for'] || req.socket.remoteAddress);
    const redisKey = `rate_limit:${identifier}`;
    
    const limit = 100; // max requests
    const windowTimeInSeconds = 60; // time window in seconds
    const windowTimeInMs = windowTimeInSeconds * 1000;
    
    const now = Date.now();
    const windowStart = now - windowTimeInMs;

    // We use a transaction (MULTI) to ensure these commands execute atomically in Redis
    const multi = redisClient.multi();
    
    // 1. Remove timestamps that fall outside the current sliding window
    multi.zRemRangeByScore(redisKey, 0, windowStart);
    
    // 2. Add the current request's timestamp (score=now, value=unique_string)
    // The value must be unique because Redis Sets drop duplicate values.
    multi.zAdd(redisKey, { score: now, value: `${now}-${Math.random()}` });
    
    // 3. Count the number of timestamps staying inside the window
    multi.zCard(redisKey);
    
    // 4. Set key TTL so it deletes itself if the user goes idle
    multi.expire(redisKey, windowTimeInSeconds);

    // Execute transaction
    const replies = await multi.exec();
    
    // replies[2] holds the response from zCard (the current request count)
    const requestCount = replies[2];

    if (requestCount > limit) {
      return res.status(429).json({
        error: 'Too many requests',
      });
    }

    next();
  } catch (error) {
    console.error('Rate Limiter Error:', error);
    next(); // Fail open behavior
  }
};

module.exports = rateLimiter;
