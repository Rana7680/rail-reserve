const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createSupportTicket,
  getMySupportTickets
} = require("../controllers/supportController");

router.use(authMiddleware);
router.get("/", getMySupportTickets);
router.post("/", createSupportTicket);

module.exports = router;
