import type { RedisClientType } from "redis";

export function connectRedis(): Promise<RedisClientType>;
export function getRedisClient(): RedisClientType;
export function disconnectRedis(): Promise<void>;
