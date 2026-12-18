const mongoose = require("mongoose");

const seatAllocationSchema = new mongoose.Schema(
  {
    seatNumber: {
      type: Number,
      required: true
    },
    coach: {
      type: String,
      required: true
    },
    berthNumber: {
      type: Number,
      required: true
    },
    berthType: {
      type: String,
      enum: ["Lower", "Middle", "Upper", "Side Lower", "Side Upper", "Seat"],
      required: true
    }
  },
  { _id: false }
);

const passengerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true,
      min: 1,
      max: 120
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true
    },
    seatAllocation: {
      type: seatAllocationSchema,
      required: true
    }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      match: /^\d{6}$/,
      required: true
    },

    paymentMethod: {
      type: String,
      enum: ["UPI", "Credit / Debit Card", "Net Banking", "Pay at Station"],
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending"
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Train",
      required: true
    },

    coachClass: {
      type: String,
      enum: ["General", "Sleeper", "AC First Tier", "AC 2 Tier", "AC 3 Tier"],
      default: "Sleeper"
    },

    passengerName: {
      type: String,
      required: true,
      trim: true
    },

    passengerAge: {
      type: Number,
      required: true,
      min: 1
    },

    passengerGender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true
    },

    seatsBooked: {
      type: Number,
      required: true,
      min: 1
    },

    seatAllocations: {
      type: [seatAllocationSchema],
      default: []
    },

    passengers: {
      type: [passengerSchema],
      default: []
    },

    totalFare: {
      type: Number,
      required: true
    },

    bookingStatus: {
      type: String,
      enum: ["Confirmed", "Cancelled"],
      default: "Confirmed"
    },

    bookingDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

bookingSchema.index(
  { bookingReference: 1 },
  { unique: true, sparse: true }
);

bookingSchema.index(
  { train: 1, "seatAllocations.seatNumber": 1 },
  {
    unique: true,
    partialFilterExpression: {
      bookingStatus: "Confirmed",
      "seatAllocations.seatNumber": { $exists: true }
    }
  }
);

module.exports = mongoose.model("Booking", bookingSchema);