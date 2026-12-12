import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { getCookieName } from "../middleware/authMiddleware.js";

/**
 * Safe login failure logger.
 * Never logs passwords, hashes, tokens or connection strings.
 */
function logLoginFailure(stage, err) {
  const summary = {
    stage,
    at: new Date().toISOString()
  };
  if (err) {
    summary.errorName = err.name || "Error";
    summary.errorMessage = err.message;
    if (err.code !== undefined) summary.errorCode = err.code;
  }
  console.error("[auth:login]", JSON.stringify(summary));
}

function cookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
  };
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Server JWT configuration missing." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    let admin;
    try {
      admin = await Admin.findOne({ email: normalizedEmail }).select("+passwordHash");
    } catch (dbErr) {
      // DB connectivity / query failure is a 500, not a credential problem.
      logLoginFailure("admin-lookup", dbErr);
      return res.status(500).json({ success: false, message: "Login service temporarily unavailable. Please try again." });
    }

    if (!admin) {
      logLoginFailure("admin-not-found");
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    if (!admin.isActive) {
      logLoginFailure("admin-inactive");
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    if (!admin.passwordHash) {
      // Record exists but hash missing (e.g. schema mismatch / partial seed) — a server data problem.
      logLoginFailure("password-hash-missing");
      return res.status(500).json({ success: false, message: "Admin account is not configured correctly. Please contact support." });
    }

    let matched = false;
    try {
      matched = await admin.comparePassword(password);
    } catch (cmpErr) {
      logLoginFailure("bcrypt-compare", cmpErr);
      return res.status(500).json({ success: false, message: "Login service temporarily unavailable. Please try again." });
    }
    if (!matched) {
      logLoginFailure("bad-password");
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    try {
      admin.lastLoginAt = new Date();
      await admin.save();
    } catch (saveErr) {
      // Non-fatal: failing to stamp lastLoginAt should not block login.
      logLoginFailure("last-login-stamp", saveErr);
    }

    let token;
    try {
      token = jwt.sign(
        { sub: admin._id.toString(), role: admin.role },
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
      );
    } catch (signErr) {
      logLoginFailure("jwt-sign", signErr);
      return res.status(500).json({ success: false, message: "Login service temporarily unavailable. Please try again." });
    }

    res.cookie(getCookieName(), token, cookieOptions());

    return res.status(200).json({
      success: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt
      }
    });
  } catch (err) {
    logLoginFailure("unhandled", err);
    return next(err);
  }
}

export async function logout(req, res) {
  res.clearCookie(getCookieName(), {
    ...cookieOptions(),
    maxAge: 0
  });
  return res.status(200).json({ success: true, message: "Logged out successfully." });
}

export async function me(req, res) {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role
    }
  });
}
