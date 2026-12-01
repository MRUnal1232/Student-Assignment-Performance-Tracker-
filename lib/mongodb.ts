import mongoose from "mongoose";

export const DB_NAME = "student_assignment_tracker";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

// Keep one connection across hot reloads in development.
const globalForMongoose = globalThis as unknown as { mongooseCache?: Cache };
const cache: Cache = globalForMongoose.mongooseCache ?? { conn: null, promise: null };
globalForMongoose.mongooseCache = cache;

export async function connectDB() {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local");

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { dbName: DB_NAME });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}
