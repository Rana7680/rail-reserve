const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getBookings,
  getOverview,
  getSupportTickets,
  getTrains,
  getUsers,
  updateSupportTicket,
  updateUser
} = require("../controllers/adminController");
const {
  addTrain,
  updateTrain
} = require("../controllers/trainController");
const { cancelBooking } = require("../controllers/bookingController");

router.use(authMiddleware, adminMiddleware);

router.get("/overview", getOverview);
router.get("/trains", getTrains);
router.post("/trains", addTrain);
router.put("/trains/:id", updateTrain);
router.get("/users", getUsers);
router.patch("/users/:userId", updateUser);
router.get("/bookings", getBookings);
router.patch("/bookings/:bookingId/cancel", cancelBooking);
router.get("/support", getSupportTickets);
router.patch("/support/:ticketId", updateSupportTicket);

module.exports = router;
