const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const SupportTicket = require("../models/SupportTicket");
const Train = require("../models/Train");
const User = require("../models/User");

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 25));
  return { page, limit, skip: (page - 1) * limit };
};

exports.getOverview = async (req, res) => {
  try {
    const [trains, users, bookings, openTickets] = await Promise.all([
      Train.countDocuments(),
      User.countDocuments(),
      Booking.countDocuments(),
      SupportTicket.countDocuments({ status: { $in: ["Open", "In Progress"] } })
    ]);

    return res.status(200).json({
      success: true,
      overview: { trains, users, bookings, openTickets }
    });
  } catch (error) {
    console.error("Admin overview failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load the administrator dashboard."
    });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [users, total] = await Promise.all([
      User.find()
        .select("name email phone role isActive createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      users: users.map((user) => ({ ...user, isActive: user.isActive !== false })),
      page,
      limit,
      total
    });
  } catch (error) {
    console.error("Admin user list failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users."
    });
  }
};

exports.getTrains = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = search
      ? {
          $or: ["trainNumber", "trainName", "source", "destination"].map(
            (field) => ({
              [field]: { $regex: escapedSearch, $options: "i" }
            })
          )
        }
      : {};
    const [trains, total] = await Promise.all([
      Train.find(filter)
        .sort({ travelDate: -1, departureTime: 1 })
        .skip(skip)
        .limit(limit),
      Train.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      trains,
      page,
      limit,
      total
    });
  } catch (error) {
    console.error("Admin train list failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve trains."
    });
  }
};

exports.updateUser = async (req, res) => {
  const { userId } = req.params;

  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID."
    });
  }

  const { name, phone, role, isActive } = req.body;
  if (
    (name !== undefined && (typeof name !== "string" || !name.trim())) ||
    (phone !== undefined && typeof phone !== "string") ||
    (role !== undefined && !["user", "admin"].includes(role)) ||
    (isActive !== undefined && typeof isActive !== "boolean")
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide valid user details."
    });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const isSelf = user._id.toString() === req.user.id;
    const nextRole = role ?? user.role;
    const nextIsActive = isActive ?? user.isActive !== false;
    if (isSelf && (nextRole !== "admin" || !nextIsActive)) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove your own administrator access."
      });
    }

    const removesActiveAdmin =
      user.role === "admin" && user.isActive !== false &&
      (nextRole !== "admin" || !nextIsActive);
    if (removesActiveAdmin) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: { $ne: false }
      });
      if (activeAdmins <= 1) {
        return res.status(400).json({
          success: false,
          message: "At least one active administrator must remain."
        });
      }
    }

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    user.role = nextRole;
    user.isActive = nextIsActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error("Admin user update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update this user."
    });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [bookings, total] = await Promise.all([
      Booking.find()
        .populate("user", "name email phone")
        .populate("train", "trainName trainNumber source destination travelDate")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      bookings,
      page,
      limit,
      total
    });
  } catch (error) {
    console.error("Admin booking list failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve bookings."
    });
  }
};

exports.getSupportTickets = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [tickets, total] = await Promise.all([
      SupportTicket.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      SupportTicket.countDocuments()
    ]);

    return res.status(200).json({
      success: true,
      tickets,
      page,
      limit,
      total
    });
  } catch (error) {
    console.error("Admin support list failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customer care requests."
    });
  }
};

exports.updateSupportTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { status, adminResponse } = req.body;
  const statuses = ["Open", "In Progress", "Resolved", "Closed"];

  if (
    !mongoose.isValidObjectId(ticketId) ||
    (status !== undefined && !statuses.includes(status)) ||
    (adminResponse !== undefined &&
      (typeof adminResponse !== "string" || adminResponse.length > 3000))
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid ticket ID, status, and response."
    });
  }

  try {
    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Customer care request not found."
      });
    }

    if (status !== undefined) ticket.status = status;
    if (adminResponse !== undefined) ticket.adminResponse = adminResponse.trim();
    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Customer care request updated.",
      ticket
    });
  } catch (error) {
    console.error("Support ticket update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update this customer care request."
    });
  }
};
