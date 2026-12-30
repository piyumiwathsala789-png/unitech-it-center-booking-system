import mongoose from 'mongoose';

let cached = globalThis.__mongooseCache;

if (!cached) {
  cached = globalThis.__mongooseCache = {
    conn: null,
    promise: null,
  };
}

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 15000,
        socketTimeoutMS: 20000,
        maxPoolSize: 10,
      })
      .then((connection) => {
        cached.conn = connection.connection;

        console.log('✅ MongoDB connected successfully');

        return cached.conn;
      })
      .catch((error) => {
        cached.promise = null;
        cached.conn = null;

        console.error('❌ MongoDB connection failed:', error.message);

        throw error;
      });
  }

  cached.conn = await cached.promise;

  return cached.conn;
}