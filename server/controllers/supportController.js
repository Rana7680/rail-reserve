const SupportTicket = require("../models/SupportTicket");

const categories = ["Payment", "Berth / Seat", "Train", "Booking", "Other"];

exports.createSupportTicket = async (req, res) => {
  const { category, subject, message } = req.body;

  if (
    !categories.includes(category) ||
    typeof subject !== "string" ||
    !subject.trim() ||
    subject.trim().length > 120 ||
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > 3000
  ) {
    return res.status(400).json({
      success: false,
      message: "Choose an issue type and provide a subject and message."
    });
  }

  try {
    const ticket = await SupportTicket.create({
      user: req.user.id,
      category,
      subject: subject.trim(),
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Your customer care request was submitted.",
      ticket
    });
  } catch (error) {
    console.error("Support ticket creation failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your customer care request."
    });
  }
};

exports.getMySupportTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      tickets
    });
  } catch (error) {
    console.error("Support ticket retrieval failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your customer care requests."
    });
  }
};
