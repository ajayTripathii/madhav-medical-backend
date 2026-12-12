import "dotenv/config";
import { connectDatabase } from "./config/database.js";
import { createApp } from "./app.js";
import { getAllowedDomains } from "./utils/urlValidator.js";

const PORT = Number(process.env.PORT) || 5000;

function validateEnvironment() {
  const errors = [];

  if (!process.env.JWT_SECRET) {
    errors.push("JWT_SECRET is required.");
  }
  if (!process.env.MONGODB_URI) {
    errors.push("MONGODB_URI is required.");
  }
  if (!process.env.PUBLIC_BASE_URL) {
    errors.push("PUBLIC_BASE_URL is required.");
  }
  if (
    process.env.NODE_ENV === "production" &&
    /localhost|127\.0\.0\.1/i.test(process.env.PUBLIC_BASE_URL || "")
  ) {
    errors.push("PUBLIC_BASE_URL must not use localhost in production.");
  }

  const allowedDomains = getAllowedDomains();
  if (allowedDomains.length === 0) {
    errors.push(
      "ALLOWED_REDIRECT_DOMAINS is required. " +
      "Set it to a comma-separated list of approved destination hostnames " +
      "(e.g. madhavmedical.in,www.madhavmedical.in). " +
      "Without this, all QR redirects will be blocked."
    );
  }

  if (errors.length > 0) {
    for (const e of errors) {
      console.error(`[Config Error] ${e}`);
    }
    throw new Error(`Server startup aborted: ${errors.length} environment variable(s) missing or invalid.`);
  }

  console.log(`[Config] Allowed redirect domains: ${allowedDomains.join(", ")}`);
  console.log(`[Config] Public base URL: ${process.env.PUBLIC_BASE_URL}`);
}

async function start() {
  validateEnvironment();
  await connectDatabase();

  const app = createApp();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Madhav Medical QR Backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
