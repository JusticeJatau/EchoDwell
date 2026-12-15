import mongoose from "mongoose";

export async function connectDB() {
  mongoose.set("bufferCommands", false);
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MongoDB not connected (MONGODB_URI not set) — some features may not work");
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn("MongoDB not connected — some features may not work:", err.message);
    return false;
  }
}
