import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import redirectRoutes from "./routes/redirectRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorMiddleware.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(helmet());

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
        // Return a clean 403 JSON instead of a thrown error (a thrown error here
        // surfaces as a generic 500 to the client).
        return callback(null, false);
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

  const blockedOrigin = (req) => {
    const origin = req.headers.origin;
    return Boolean(origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin));
  };

  const corsBlocker = (req, res, next) => {
    if (blockedOrigin(req)) {
      console.error("[CORS] Blocked origin:", req.headers.origin);
      return res.status(403).json({ success: false, message: "Origin not allowed by CORS policy." });
    }
    return next();
  };

  // Blocked origins get a clean 403 before hitting routes, rate limiter or DB.
  // Preflight OPTIONS requests are answered here directly.
  app.use((req, res, next) => {
    if (blockedOrigin(req)) return corsBlocker(req, res, () => {
      // Allowed preflight: let the cors middleware handle it on the way back.
      if (req.method === "OPTIONS") return res.sendStatus(200);
      return next();
    });
    if (req.method === "OPTIONS") return res.sendStatus(200);
    return next();
  });

  app.use("/qr", redirectRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/qr", qrRoutes);
  app.use("/api/analytics", analyticsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
