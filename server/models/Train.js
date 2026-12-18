const mongoose = require("mongoose");

const trainSchema = new mongoose.Schema(
  {
    trainNumber: {
      type: String,
      required: true,
      trim: true
    },
    trainName: {
      type: String,
      required: true,
      trim: true
    },
    source: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: String,
      required: true,
      trim: true
    },
    departureTime: {
      type: String,
      required: true
    },
    arrivalTime: {
      type: String,
      required: true
    },
    availableSeats: {
      type: Number,
      default: 100
    },
    fare: {
      type: Number,
      required: true
    },
    travelDate: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// A train can run on multiple dates, but only one
// record per train number per journey date.
trainSchema.index(
  { trainNumber: 1, travelDate: 1 },
  { unique: true }
);

module.exports = mongoose.model("Train", trainSchema);