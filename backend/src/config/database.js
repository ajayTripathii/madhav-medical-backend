import dns from "node:dns";
import mongoose from "mongoose";

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in environment variables.");
  }
  if (uri.startsWith("mongodb+srv://")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    autoIndex: true
  });
  return mongoose.connection;
}
