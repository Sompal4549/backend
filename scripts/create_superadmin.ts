/**
 * Creates (or, with --reset, updates the password of) a superadmin on the database in MONGO_URI_MAIN.
 *
 *   MONGO_URI_MAIN="<the live database>" ADMIN_EMAIL="name@example.com" ADMIN_PASSWORD="…" ADMIN_NAME="Charu" \
 *     npx tsx scripts/create_superadmin.ts            # creates; stops if the email already exists
 *     … npx tsx scripts/create_superadmin.ts --reset  # sets the password of an existing user and makes it a superadmin
 *
 * The email and password come only from the environment (never saved in the repository). The password is hashed by the
 * user model before it is stored.
 */
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const main = async () => {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  const name = String(process.env.ADMIN_NAME || "Admin").trim();
  const reset = process.argv.includes("--reset");
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters).");

  const { connectDatabase } = await import("../src/config/database.config");
  const { UserModel } = await import("../src/models/user.model");
  await connectDatabase();
  console.log(`Database: ${mongoose.connection.host}/${mongoose.connection.name}`);

  const existing = await UserModel.findOne({ email }).select("+password");
  if (existing && !reset) throw new Error(`${email} already exists (role ${existing.role}). Run with --reset to set its password and make it a superadmin.`);
  if (existing) {
    existing.password = password;
    existing.role = "superadmin";
    existing.adminAccess = true;
    existing.adminRole = "superadmin";
    existing.crmAccess = true;
    existing.productAccess = "both";
    existing.emailVerified = true;
    existing.loginAttempts = 0;
    existing.lockUntil = undefined;
    await existing.save();
    console.log(`Updated ${email}: superadmin, password set.`);
  } else {
    await UserModel.create({
      name,
      email,
      password,
      role: "superadmin",
      emailVerified: true,
      adminAccess: true,
      adminRole: "superadmin",
      crmAccess: true,
      productAccess: "both",
    });
    console.log(`Created superadmin ${email}.`);
  }
  const saved = await UserModel.findOne({ email }).select("+password");
  console.log(`Password check: ${saved ? await saved.comparePassword(password) : false}`);
};

main()
  .then(() => mongoose.disconnect())
  .catch(async (error) => {
    console.error("Failed:", error.message);
    await mongoose.disconnect().catch(() => undefined);
    process.exit(1);
  });
