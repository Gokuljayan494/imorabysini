import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  // Fail loudly during dev/build if the connection string is missing.
  // On Vercel, set MONGODB_URI in Project Settings → Environment Variables.
  console.warn(
    "[anora] MONGODB_URI is not set. Add it to .env.local (local) or Vercel env vars."
  );
}

// Reuse the connection across hot reloads (dev) and serverless invocations (Vercel).
// Each serverless instance keeps a single pooled connection instead of opening one per request.
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache ?? {
  conn: null,
  promise: null,
};

global._mongooseCache = cached;

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined. Set it in your environment.");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        // Keep pool small — serverless functions are short-lived.
        maxPoolSize: 5,
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
