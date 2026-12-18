const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createHash, randomBytes } = require("node:crypto");
const {
  isEmailConfigured,
  sendPasswordResetEmail
} = require("../services/emailService");

// USER REGISTRATION
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Never accept a role from public registration.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || "",
      role: "user"
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });
  }
};


// USER LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user || user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};

// REQUEST A PASSWORD RESET
exports.requestPasswordReset = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address."
    });
  }

  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Password reset email is not configured. Please contact customer care."
    });
  }

  let user;

  try {
    user = await User.findOne({ email }).select(
      "+passwordResetTokenHash +passwordResetExpires"
    );

    let resetUrl = null;
    if (user) {
      const token = randomBytes(32).toString("hex");
      user.passwordResetTokenHash = createHash("sha256").update(token).digest("hex");
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      const clientUrl = new URL(
        process.env.CLIENT_URL || "http://localhost:5173"
      );
      clientUrl.pathname = "/reset-password";
      clientUrl.searchParams.set("token", token);
      resetUrl = clientUrl.toString();
    }

    await sendPasswordResetEmail(email, resetUrl);

    return res.status(200).json({
      success: true,
      message: "If an account exists for that email, a reset link has been sent."
    });
  } catch (error) {
    if (user) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save().catch((cleanupError) => {
        console.error("Could not clear failed password reset token:", cleanupError.message);
      });
    }

    console.error("Password reset email failed:", error.message);
    return res.status(502).json({
      success: false,
      message: "Password reset email could not be sent. Please try again later."
    });
  }
};

// RESET PASSWORD WITH A SINGLE-USE TOKEN
exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/i.test(token) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid reset link and a password of at least 8 characters are required."
    });
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { $gt: new Date() }
      },
      {
        $set: { password: passwordHash },
        $unset: {
          passwordResetTokenHash: "",
          passwordResetExpires: ""
        }
      },
      { new: true, runValidators: true }
    ).select("_id");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or expired."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password updated. You can now log in."
    });
  } catch (error) {
    console.error("Password reset failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset the password. Please try again."
    });
  }
};