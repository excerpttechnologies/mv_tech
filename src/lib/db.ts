import "server-only";
import mongoose from "mongoose";

/**
 * Shared Mongoose connection. The connection promise is cached on globalThis
 * so dev-mode hot reloads (and concurrent requests) reuse a single pool.
 */
const globalForMongo = globalThis as unknown as {
  _mongoose?: Promise<typeof mongoose>;
  _mongoDownUntil?: number;
  _mongoLastLog?: number;
};

/** After a failed connection, skip the database for this long instead of waiting on every request. */
const RETRY_AFTER_MS = 30_000;

// Fail fast when not connected instead of queueing queries until a timeout.
mongoose.set("bufferCommands", false);

// As soon as the database is back, stop skipping it.
mongoose.connection.on("connected", () => {
  globalForMongo._mongoDownUntil = 0;
});

export const isDbConfigured = () => Boolean(process.env.MONGODB_URI);

export class DbUnavailableError extends Error {}

/** Connects (once) and returns the Mongoose instance. Call before using any model. */
export async function connectDb(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new DbUnavailableError("MONGODB_URI is not set. Add it to your .env file.");
  }
  if (mongoose.connection.readyState === 1) return mongoose;
  if (Date.now() < (globalForMongo._mongoDownUntil ?? 0)) {
    throw new DbUnavailableError("MongoDB is unreachable (will retry shortly).");
  }
  if (globalForMongo._mongoose) {
    if (mongoose.connection.readyState !== 2) {
      // Was connected before but the server went away. Mongoose keeps
      // reconnecting in the background; let this request try, and have the
      // requests in the next window fall back immediately instead of each
      // waiting for the server-selection timeout.
      globalForMongo._mongoDownUntil = Date.now() + RETRY_AFTER_MS;
    }
    return globalForMongo._mongoose;
  }
  globalForMongo._mongoose = mongoose
    .connect(uri, {
      dbName: process.env.MONGODB_DB || "mvtechnics",
      serverSelectionTimeoutMS: 5000,
    })
    .then((m) => {
      globalForMongo._mongoDownUntil = 0;
      return m;
    })
    .catch((err) => {
      // Allow a retry later instead of caching the failure forever.
      globalForMongo._mongoose = undefined;
      globalForMongo._mongoDownUntil = Date.now() + RETRY_AFTER_MS;
      throw err;
    });
  return globalForMongo._mongoose;
}

/** The underlying driver database (used for GridFS file storage). */
export async function getNativeDb() {
  const m = await connectDb();
  const db = m.connection.db;
  if (!db) throw new DbUnavailableError("MongoDB connection is not ready.");
  return db;
}

/**
 * Logs a database outage as a single short line, at most once per retry
 * window, so an offline database doesn't flood the server log.
 */
export function reportDbError(scope: string, err: unknown) {
  const now = Date.now();
  if (now - (globalForMongo._mongoLastLog ?? 0) < RETRY_AFTER_MS) return;
  globalForMongo._mongoLastLog = now;
  const reason = err instanceof Error ? err.message : String(err);
  console.warn(
    `[${scope}] MongoDB unavailable (${reason}). Showing built-in content. ` +
      `Check MONGODB_URI in .env and that MongoDB is running.`,
  );
}
