const express = require("express");
const router = express.Router();

const {
  addTrain,
  getAllTrains,
  getTrainById,
  searchTrains,
  updateTrain
} = require("../controllers/trainController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public routes
router.get("/all", getAllTrains);
router.get("/search", searchTrains);
router.get("/:id", getTrainById);

// Admin-only route
router.post("/add", authMiddleware, adminMiddleware, addTrain);
router.put("/:id", authMiddleware, adminMiddleware, updateTrain);

module.exports = router;