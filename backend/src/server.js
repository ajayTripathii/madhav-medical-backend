import "dotenv/config";
import { connectDatabase } from "./config/database.js";
import { createApp } from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required.");
  }

  await connectDatabase();

  const app = createApp();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Madhav Medical QR Backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
