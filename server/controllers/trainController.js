const Train = require("../models/Train");
const mongoose = require("mongoose");

// Escape special characters in station names for safe regex searches
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Validate and get the start and end of a journey date
const getDateRange = (dateString) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const start = new Date(`${dateString}T00:00:00.000Z`);

  if (
    Number.isNaN(start.getTime()) ||
    start.toISOString().slice(0, 10) !== dateString
  ) {
    return null;
  }

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

// ADD NEW TRAIN
exports.addTrain = async (req, res) => {
  try {
    const {
      trainNumber,
      trainName,
      source,
      destination,
      departureTime,
      arrivalTime,
      availableSeats = 100,
      fare,
      travelDate
    } = req.body;

    if (
      !trainNumber ||
      !trainName ||
      !source ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      fare === undefined ||
      !travelDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required train details"
      });
    }

    const dateRange = getDateRange(
      String(travelDate).slice(0, 10)
    );

    if (!dateRange) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid journey date in YYYY-MM-DD format"
      });
    }

    const fareValue = Number(fare);
    const seatsValue = Number(availableSeats);

    if (!Number.isFinite(fareValue) || fareValue <= 0) {
      return res.status(400).json({
        success: false,
        message: "Fare must be a positive number"
      });
    }

    if (
      !Number.isInteger(seatsValue) ||
      seatsValue < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Available seats must be a non-negative whole number"
      });
    }

    if (
      source.trim().toLowerCase() ===
      destination.trim().toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Source and destination cannot be the same"
      });
    }

    const train = await Train.create({
      trainNumber: String(trainNumber).trim(),
      trainName: trainName.trim(),
      source: source.trim(),
      destination: destination.trim(),
      departureTime,
      arrivalTime,
      availableSeats: seatsValue,
      fare: fareValue,
      travelDate: dateRange.start
    });

    return res.status(201).json({
      success: true,
      message: "Train added successfully",
      train
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This train already exists for this journey date"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to add train",
      error: error.message
    });
  }
};

// UPDATE AN EXISTING TRAIN
exports.updateTrain = async (req, res) => {
  const { id } = req.params;
  const {
    trainNumber,
    trainName,
    source,
    destination,
    departureTime,
    arrivalTime,
    availableSeats,
    fare,
    travelDate
  } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid train ID"
    });
  }

  const requiredTextFields = [
    trainNumber,
    trainName,
    source,
    destination,
    departureTime,
    arrivalTime
  ];
  if (
    requiredTextFields.some(
      (field) => typeof field !== "string" || !field.trim()
    ) ||
    fare === undefined ||
    availableSeats === undefined ||
    typeof travelDate !== "string" ||
    !travelDate
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required train details"
    });
  }

  const dateRange = getDateRange(String(travelDate).slice(0, 10));
  const fareValue = Number(fare);
  const seatsValue = Number(availableSeats);
  if (
    !dateRange ||
    !Number.isFinite(fareValue) ||
    fareValue <= 0 ||
    !Number.isInteger(seatsValue) ||
    seatsValue < 0 ||
    source.trim().toLowerCase() === destination.trim().toLowerCase()
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide valid route, date, fare, and available seat values"
    });
  }

  try {
    const train = await Train.findById(id);
    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    const trainNumberValue = String(trainNumber).trim();
    const duplicate = await Train.exists({
      _id: { $ne: id },
      trainNumber: trainNumberValue,
      travelDate: dateRange.start
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This train number already exists for that journey date"
      });
    }

    Object.assign(train, {
      trainNumber: trainNumberValue,
      trainName: trainName.trim(),
      source: source.trim(),
      destination: destination.trim(),
      departureTime,
      arrivalTime,
      availableSeats: seatsValue,
      fare: fareValue,
      travelDate: dateRange.start
    });
    await train.save();

    return res.status(200).json({
      success: true,
      message: "Train updated successfully",
      train
    });
  } catch (error) {
    console.error("Train update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update train"
    });
  }
};

// GET ALL TRAINS
exports.getAllTrains = async (req, res) => {
  try {
    const trains = await Train.find().sort({
      travelDate: 1,
      departureTime: 1
    });

    return res.status(200).json({
      success: true,
      count: trains.length,
      trains
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve trains",
      error: error.message
    });
  }
};

// GET TRAIN BY ID
exports.getTrainById = async (req, res) => {
  try {
    const train = await Train.findById(req.params.id);

    if (!train) {
      return res.status(404).json({
        success: false,
        message: "Train not found"
      });
    }

    return res.status(200).json({
      success: true,
      train
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid train ID"
    });
  }
};

// SEARCH TRAINS BY ROUTE AND DATE
exports.searchTrains = async (req, res) => {
  try {
    const { source, destination, travelDate } = req.query;

    if (!source || !destination || !travelDate) {
      return res.status(400).json({
        success: false,
        message: "Source, destination and travel date are required"
      });
    }

    const dateRange = getDateRange(travelDate);

    if (!dateRange) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel date. Use YYYY-MM-DD format"
      });
    }

    const trains = await Train.find({
      source: {
        $regex: `^${escapeRegex(source.trim())}$`,
        $options: "i"
      },
      destination: {
        $regex: `^${escapeRegex(destination.trim())}$`,
        $options: "i"
      },
      travelDate: {
        $gte: dateRange.start,
        $lt: dateRange.end
      },
      availableSeats: { $gt: 0 }
    }).sort({ departureTime: 1 });

    return res.status(200).json({
      success: true,
      count: trains.length,
      trains
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Train search failed",
      error: error.message
    });
  }
};