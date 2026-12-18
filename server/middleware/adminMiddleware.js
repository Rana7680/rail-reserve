const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin permission required"
    });
  }

  req.isAdmin = true;
  return next();
};

module.exports = adminMiddleware;
