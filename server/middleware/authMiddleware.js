const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  let decoded;
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const token = authHeader.split(" ")[1];

    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }

  try {
    const user = await User.findById(decoded.id).select("role isActive").lean();
    if (!user || user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: "Account is unavailable"
      });
    }

    req.user = { ...decoded, role: user.role };
    return next();
  } catch (error) {
    console.error("Account verification failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify account access"
    });
  }
};

module.exports = authMiddleware;