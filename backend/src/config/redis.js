import "dotenv/config";
import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.on("error", (err) => {
  console.error("[Redis] Erro de conexão:", err.message);
});

redisClient.on("connect", () => {
  console.log("[Redis] Conectando...");
});

redisClient.on("ready", () => {
  console.log("[Redis] Conectado e pronto!");
});

redisClient.on("reconnecting", () => {
  console.log("[Redis] Tentando reconectar...");
});

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  return redisClient;
}

export function getRedisClient() {
  if (!redisClient.isReady) {
    throw new Error("Redis não está disponível");
  }

  return redisClient;
}

export async function disconnectRedis() {
  if (redisClient.isOpen) {
    await redisClient.close();
  }
}
