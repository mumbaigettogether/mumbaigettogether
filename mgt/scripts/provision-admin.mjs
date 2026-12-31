// Run locally with ADMIN_EMAIL, ADMIN_FIRST_NAME, ADMIN_PHONE and ADMIN_PASSWORD in the environment.
import nextEnv from "@next/env";
import mongoose from "mongoose";
import argon2 from "argon2";
import validator from "validator";

nextEnv.loadEnvConfig(process.cwd(), true);
const { ADMIN_EMAIL, ADMIN_FIRST_NAME, ADMIN_PHONE, ADMIN_PASSWORD, MONGODB_URI } = process.env;
const email = ADMIN_EMAIL?.trim().toLowerCase();
if (!email || !validator.isEmail(email) || !(ADMIN_FIRST_NAME?.trim().length >= 2 && ADMIN_FIRST_NAME.trim().length <= 20) || !/^\d{10}$/.test(ADMIN_PHONE ?? "") ||
    !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 1024 || !MONGODB_URI) {
  throw new Error("Set ADMIN_EMAIL, ADMIN_FIRST_NAME, ADMIN_PHONE (10 digits), ADMIN_PASSWORD (12+ characters) and MONGODB_URI.");
}

try {
  await mongoose.connect(MONGODB_URI);
  const now = new Date();
  const result = await mongoose.connection.collection("admins").updateOne({ email }, {
    $setOnInsert: {
      email, firstName: ADMIN_FIRST_NAME.trim(), phone: ADMIN_PHONE, role: "ADMIN", method: "WebApp",
      password: await argon2.hash(ADMIN_PASSWORD, { type: argon2.argon2id }),
      createdAt: now, updatedAt: now,
    },
  }, { upsert: true });
  console.log(result.upsertedCount ? "Admin created." : "Existing account left unchanged.");
} catch {
  console.error("Could not provision the admin. Check your MongoDB connection and admin details.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
