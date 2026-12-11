import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import Admin from "../src/models/Admin.js";

async function run() {
  const name = (process.env.ADMIN_NAME || "Madhav Store Admin").trim();
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";

  if (!email || !password || password.length < 8) {
    throw new Error("Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (min 8 chars) in .env before running createAdmin.");
  }

  await connectDatabase();
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await Admin.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.isActive = true;
    await existing.save();
    console.log(`Updated existing admin account: ${email}`);
  } else {
    await Admin.create({
      name,
      email,
      passwordHash,
      role: "superadmin",
      isActive: true
    });
    console.log(`Created new admin account: ${email}`);
  }

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("createAdmin failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
