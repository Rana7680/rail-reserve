const express = require("express");
const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword
} = require("../controllers/authController");

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again later."
  }
});

// User registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

router.post("/forgot-password", passwordResetLimiter, requestPasswordReset);
router.post("/reset-password", passwordResetLimiter, resetPassword);

module.exports = router;