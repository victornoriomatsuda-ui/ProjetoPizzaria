import { getRedisClient } from "../config/redis.d.ts";

export const cacheService = {
  async set(key, value, expiration = 3600) {
    const redis = getRedisClient();

    await redis.set(key, JSON.stringify(value), {
      EX: expiration,
    });
  },

  async get(key) {
    const redis = getRedisClient();

    const value = await redis.get(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value);
  },

  async delete(key) {
    const redis = getRedisClient();

    return redis.del(key);
  },

  async exists(key) {
    const redis = getRedisClient();

    return redis.exists(key);
  },
};
