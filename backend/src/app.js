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

  app.use(helmet({
    contentSecurityPolicy: false
  }));

  const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS: origin not allowed — ${origin}`));
      },
      credentials: true
    })
  );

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
    skip: () => process.env.NODE_ENV === "test"
  });
  app.use("/api", apiLimiter);

  // Root route — confirms the backend is reachable (useful for Render health checks and manual verification)
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Madhav Medical QR Backend is running",
      status: "active"
    });
  });

  // Health endpoint — includes database readiness without exposing credentials or internals
  app.get("/health", (_req, res) => {
    const dbState = mongoose.connection.readyState;
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const dbReady = dbState === 1;
    const statusCode = dbReady ? 200 : 503;
    res.status(statusCode).json({
      status: dbReady ? "ok" : "degraded",
      service: "madhav-medical-qr-backend",
      database: dbReady ? "connected" : "unavailable",
      timestamp: new Date().toISOString()
    });
  });


  app.use("/qr", redirectRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/qr", qrRoutes);
  app.use("/api/analytics", analyticsRoutes);

  // Serve admin panel at /admin — built from admin/vite.config.js into backend/admin-dist
  const adminDist = join(__dirname, "../admin-dist");

  // Redirect /admin → /admin/ so relative asset paths work
  app.get("/admin", (_req, res) => res.redirect(301, "/admin/"));

  app.use("/admin", express.static(adminDist, { index: "index.html" }));

  // SPA fallback — /admin/login, /admin/dashboard etc all serve index.html
  app.get("/admin/*", (_req, res) => {
    res.sendFile(join(adminDist, "index.html"));
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
