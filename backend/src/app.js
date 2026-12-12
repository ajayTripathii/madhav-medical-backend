import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import authRoutes from "./routes/authRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import redirectRoutes from "./routes/redirectRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorMiddleware.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // Explicit frontend origins allowed to access this backend.
  const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const corsOptions = {
    origin(origin, callback) {
      // Allow requests without Origin (server-to-server, health checks).
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error(`[CORS BLOCKED] Origin: ${origin}`);

      return callback(new Error(`CORS: origin not allowed — ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    optionsSuccessStatus: 204,
  };

  app.use(cors(corsOptions));

  // Explicit preflight handling.
  app.options(/.*/, cors(corsOptions));

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  }

  app.use(express.json({ limit: "64kb" }));
  app.use(cookieParser());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
  });

  app.use("/api", apiLimiter);

  // Backend root.
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Madhav Medical QR Backend is running",
      status: "active",
    });
  });

  // Health check.
  app.get("/health", (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;

    res.status(dbReady ? 200 : 503).json({
      status: dbReady ? "ok" : "degraded",
      service: "madhav-medical-qr-backend",
      database: dbReady ? "connected" : "unavailable",
      timestamp: new Date().toISOString(),
    });
  });

  // Public QR redirect.
  app.use("/qr", redirectRoutes);

  // API routes.
  app.use("/api/auth", authRoutes);
  app.use("/api/qr", qrRoutes);
  app.use("/api/analytics", analyticsRoutes);

  // Admin panel static files.
  const adminDist = join(__dirname, "../admin-dist");

  app.use("/admin", express.static(adminDist));

  // Express 5 SPA fallback.
  app.get("/admin/*splat", (_req, res) => {
    res.sendFile(join(adminDist, "index.html"));
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
