import mongoose from "mongoose";

const cached = globalThis.__mongooseCache || { conn: null, promise: null, failedAt: 0 };
globalThis.__mongooseCache = cached;

const RETRY_COOLDOWN_MS = 30000;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("<username>")) {
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (cached.failedAt && Date.now() - cached.failedAt < RETRY_COOLDOWN_MS) {
    return null;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 4000,
        bufferCommands: false
      })
      .then((instance) => {
        cached.failedAt = 0;
        return instance;
      })
      .catch(() => {
        cached.promise = null;
        cached.failedAt = Date.now();
        return null;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
