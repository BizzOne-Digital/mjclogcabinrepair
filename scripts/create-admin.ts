/**
 * Creates the first admin account from ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD.
 * Refuses to overwrite an existing account unless --reset-password is passed.
 * Remove ADMIN_INITIAL_PASSWORD from your environment after running this.
 */
import { MONGODB_URI } from "./env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { AdminUser, Session } from "../src/models";

function problems(pw: string) {
  if (pw.length < 12) return "must be at least 12 characters";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return "must include upper and lower case letters and a number";
  if (/password|changeme|admin|123456/i.test(pw)) return "is too easy to guess";
  return null;
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD ?? "";
  const reset = process.argv.includes("--reset-password");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set a valid ADMIN_EMAIL.");
  const p = problems(password);
  if (p) throw new Error(`ADMIN_INITIAL_PASSWORD ${p}.`);

  await mongoose.connect(MONGODB_URI!);
  await AdminUser.syncIndexes();
  await Session.syncIndexes();
  const existing = await AdminUser.findOne({ email });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing && !reset) {
    console.log(`Admin ${email} already exists. Use --reset-password to replace its password.`);
  } else if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    await Session.deleteMany({ userId: existing._id });
    console.log(`Password reset for ${email}. All existing sessions were signed out.`);
  } else {
    await AdminUser.create({ email, passwordHash, name: "Administrator" });
    console.log(`Created admin ${email}.`);
  }
  console.log("Now remove ADMIN_INITIAL_PASSWORD from your environment.");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("create-admin failed:", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
