import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

// Prevent multiple client instances in development during hot-reloads
const globalForDb = globalThis as unknown as {
  db: ReturnType<typeof createClient> | undefined;
};

export const db = globalForDb.db ?? createClient({
  url,
  authToken,
});

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
