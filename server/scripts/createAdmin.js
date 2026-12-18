require("dotenv").config();

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "RailReserve Administrator";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set a valid ADMIN_EMAIL in server/.env");
  }
  if (!password || password.length < 12) {
    throw new Error("Set an ADMIN_PASSWORD of at least 12 characters in server/.env");
  }

  try {
    await connectDB();
    const user = await User.findOne({ email });
    const passwordHash = await bcrypt.hash(password, 12);

    if (user) {
      user.name = name;
      user.password = passwordHash;
      user.role = "admin";
      user.isActive = true;
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
    } else {
      await User.create({
        name,
        email,
        password: passwordHash,
        role: "admin",
        isActive: true
      });
    }

    console.log(`Administrator account is ready for ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin().catch((error) => {
  console.error("Administrator setup failed:", error.message);
  process.exitCode = 1;
});
