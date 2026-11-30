
import express from "express";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";
import { redis } from "./config/redis.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "NotifyFlow",
    message: "Reliable Notification Service"
  });
});

app.get("/health", async (req, res) => {
  const [postgresResult, redisResult] =
    await Promise.allSettled([
      pool.query("SELECT 1"),
      redis.ping()
    ]);

  const postgresHealthy =
    postgresResult.status === "fulfilled";

  const redisHealthy =
    redisResult.status === "fulfilled" &&
    redisResult.value === "PONG";

  const isHealthy = postgresHealthy && redisHealthy;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "unhealthy",
    services: {
      postgres: postgresHealthy ? "up" : "down",
      redis: redisHealthy ? "up" : "down"
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(env.port, () => {
  console.log(
    `NotifyFlow API running at http://localhost:${env.port}`
  );
});
