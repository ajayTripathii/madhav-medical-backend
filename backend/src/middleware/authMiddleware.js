import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export function getCookieName() {
  return process.env.COOKIE_NAME || "madhav_admin_token";
}

export async function requireAdmin(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Server authentication is not configured." });
    }

    const cookieToken = req.cookies?.[getCookieName()];
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.sub).select("_id name email role isActive");
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: "Session is invalid or account is disabled." });
    }

    req.admin = admin;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired authentication token." });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, message: "Insufficient permissions." });
    }
    return next();
  };
}
