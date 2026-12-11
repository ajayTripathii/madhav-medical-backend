import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { getCookieName } from "../middleware/authMiddleware.js";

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
    const admin = await Admin.findOne({ email: normalizedEmail }).select("+passwordHash");
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const matched = await admin.comparePassword(password);
    if (!matched) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = jwt.sign(
      { sub: admin._id.toString(), role: admin.role },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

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
