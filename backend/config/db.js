import mongoose from "mongoose";

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  try {
    const connUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sparkwatch";

    if (!cached.promise) {
      cached.promise = mongoose
        .connect(connUri, { serverSelectionTimeoutMS: 10000 })
        .then((m) => {
          console.log(`MongoDB Connected: ${m.connection.host}`);
          return m;
        })
        .catch((err) => {
          cached.promise = null;
          throw err;
        });
    }

    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Do not exit process in serverless/dev environments
    if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};

export default connectDB;
