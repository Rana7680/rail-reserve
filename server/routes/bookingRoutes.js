const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");

// Create booking
router.post("/", authMiddleware, createBooking);

// Get booking history
router.get("/my-bookings", authMiddleware, getMyBookings);

// Cancel booking
router.patch("/:bookingId/cancel", authMiddleware, cancelBooking);

module.exports = router;