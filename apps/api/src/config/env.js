import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(
  new URL("../../../../.env", import.meta.url)
);

dotenv.config({ path: envPath });

export const env = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL
};

if (!env.databaseUrl || !env.redisUrl) {
  throw new Error("Missing required environment variables");
}