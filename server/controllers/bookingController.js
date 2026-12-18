const mongoose = require("mongoose");
const { randomInt } = require("node:crypto");
const Booking = require("../models/Booking");
const Train = require("../models/Train");

const COACH_CLASS_CONFIG = {
  General: {
    prefix: "GEN",
    capacity: 90,
    berthTypes: ["Seat"]
  },
  Sleeper: {
    prefix: "S",
    capacity: 72,
    berthTypes: [
      "Lower",
      "Middle",
      "Upper",
      "Lower",
      "Middle",
      "Upper",
      "Side Lower",
      "Side Upper"
    ]
  },
  "AC First Tier": {
    prefix: "H",
    capacity: 24,
    berthTypes: ["Lower", "Upper", "Lower", "Upper"]
  },
  "AC 2 Tier": {
    prefix: "A",
    capacity: 48,
    berthTypes: ["Lower", "Upper", "Lower", "Upper", "Side Lower", "Side Upper"]
  },
  "AC 3 Tier": {
    prefix: "B",
    capacity: 64,
    berthTypes: [
      "Lower",
      "Middle",
      "Upper",
      "Lower",
      "Middle",
      "Upper",
      "Side Lower",
      "Side Upper"
    ]
  }
};

const generateBookingReference = async (session) => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const bookingReference = String(randomInt(100000, 1000000));
    const existingBooking = await Booking.exists({ bookingReference }).session(
      session
    );

    if (!existingBooking) {
      return bookingReference;
    }
  }

  throw new Error("Unable to generate a unique booking reference");
};

const allocateSeats = (seatCount, totalCapacity, occupiedSeats, coachClass) => {
  const coachConfig = COACH_CLASS_CONFIG[coachClass];
  const availableSeats = [];

  for (let seatNumber = 1; seatNumber <= totalCapacity; seatNumber += 1) {
    if (!occupiedSeats.has(seatNumber)) {
      availableSeats.push(seatNumber);
    }
  }

  if (availableSeats.length < seatCount) {
    throw new Error("Unable to allocate seats for this train");
  }

  return Array.from({ length: seatCount }, () => {
    const [seatNumber] = availableSeats.splice(
      randomInt(availableSeats.length),
      1
    );
    const coachSeatNumber = (seatNumber - 1) % coachConfig.capacity;
    const berthIndex = coachSeatNumber % coachConfig.berthTypes.length;

    return {
      seatNumber,
      coach: `${coachConfig.prefix}${Math.floor(
        (seatNumber - 1) / coachConfig.capacity
      ) + 1}`,
      berthNumber:
        coachConfig.berthTypes.length === 1
          ? coachSeatNumber + 1
          : berthIndex + 1,
      berthType: coachConfig.berthTypes[berthIndex]
    };
  });
};

// CREATE BOOKING
exports.createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      trainId,
      passengers: submittedPassengers,
      passengerName,
      passengerAge,
      passengerGender,
      seatsBooked,
      coachClass = "Sleeper",
      paymentMethod
    } = req.body;

    const userId = req.user.id;
    const passengers = Array.isArray(submittedPassengers)
      ? submittedPassengers
      : passengerName
        ? [{ name: passengerName, age: passengerAge, gender: passengerGender }]
        : [];
    const seats = passengers.length;

    // Validate required fields
    if (
      !trainId ||
      passengers.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all booking details",
      });
    }

    if (passengers.length > 4) {
      return res.status(400).json({
        success: false,
        message: "You can book for no more than 4 passengers at a time"
      });
    }

    if (!Array.isArray(submittedPassengers) && Number(seatsBooked) > 1) {
      return res.status(400).json({
        success: false,
        message: "Add each passenger separately. A booking supports up to 4 passengers."
      });
    }

    const normalizedPassengers = [];
    for (const [index, passenger] of passengers.entries()) {
      const name =
        typeof passenger?.name === "string" ? passenger.name.trim() : "";
      const age = Number(passenger?.age);
      const gender = passenger?.gender;

      if (!name || !Number.isInteger(age) || age < 1 || age > 120) {
        return res.status(400).json({
          success: false,
          message: `Enter a name and a valid age for passenger ${index + 1}`
        });
      }

      if (!["Male", "Female", "Other"].includes(gender)) {
        return res.status(400).json({
          success: false,
          message: `Select a valid gender for passenger ${index + 1}`
        });
      }

      normalizedPassengers.push({ name, age, gender });
    }

    if (!mongoose.isValidObjectId(trainId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid train ID",
      });
    }

    if (
      !["UPI", "Credit / Debit Card", "Net Banking", "Pay at Station"].includes(
        paymentMethod
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a supported payment method",
      });
    }

    if (!Object.hasOwn(COACH_CLASS_CONFIG, coachClass)) {
      return res.status(400).json({
        success: false,
        message: "Please select a supported coach class"
      });
    }

    let booking;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        await session.withTransaction(async () => {
          // Atomically reserve seats only if enough are available
          const train = await Train.findOneAndUpdate(
            {
              _id: trainId,
              availableSeats: { $gte: seats },
            },
            {
              $inc: { availableSeats: -seats },
            },
            {
              new: true,
              session,
            }
          );

          if (!train) {
            const exists = await Train.exists({ _id: trainId }).session(session);

            throw new Error(
              exists ? "Not enough seats available" : "Train not found"
            );
          }

          const confirmedBookings = await Booking.find({
            train: trainId,
            bookingStatus: { $ne: "Cancelled" }
          })
            .select("seatsBooked seatAllocations")
            .session(session)
            .lean();
          const alreadyBooked = confirmedBookings.reduce(
            (total, existingBooking) => total + existingBooking.seatsBooked,
            0
          );
          const totalCapacity = train.availableSeats + seats + alreadyBooked;
          const occupiedSeats = new Set();
          let nextLegacySeat = 1;

          for (const existingBooking of confirmedBookings) {
            const allocations = existingBooking.seatAllocations || [];

            for (const allocation of allocations) {
              occupiedSeats.add(allocation.seatNumber);
            }

            const unallocatedCount = Math.max(
              0,
              existingBooking.seatsBooked - allocations.length
            );

            for (let index = 0; index < unallocatedCount; index += 1) {
              while (occupiedSeats.has(nextLegacySeat)) {
                nextLegacySeat += 1;
              }
              occupiedSeats.add(nextLegacySeat);
              nextLegacySeat += 1;
            }
          }

          const seatAllocations = allocateSeats(
            seats,
            totalCapacity,
            occupiedSeats,
            coachClass
          );
          const passengersWithSeats = normalizedPassengers.map(
            (passenger, index) => ({
              ...passenger,
              seatAllocation: seatAllocations[index]
            })
          );
          const bookingReference = await generateBookingReference(session);
          const totalFare = train.fare * seats;

          const createdBookings = await Booking.create(
            [
              {
                bookingReference,
                user: userId,
                train: trainId,
                passengerName: normalizedPassengers[0].name,
                passengerAge: normalizedPassengers[0].age,
                passengerGender: normalizedPassengers[0].gender,
                seatsBooked: seats,
                coachClass,
                seatAllocations,
                passengers: passengersWithSeats,
                paymentMethod,
                paymentStatus: "Pending",
                totalFare,
              },
            ],
            { session }
          );

          booking = createdBookings[0];
        });

        break;
      } catch (error) {
        const referenceCollision =
          error.code === 11000 &&
          (error.keyPattern?.bookingReference ||
            error.message.includes("bookingReference"));

        if (!referenceCollision || attempt === 4) {
          throw error;
        }
      }
    }

    return res.status(201).json({
      success: true,
      message: "Ticket booked successfully",
      booking,
    });
  } catch (error) {
    const status =
      error.message === "Train not found" ? 404 :
      error.message === "Not enough seats available" ? 400 : 500;

    return res.status(status).json({
      success: false,
      message: status === 500 && error.message !== "Unable to allocate seats for this train"
        ? "Unable to create booking"
        : error.message,
    });
  } finally {
    await session.endSession();
  }
};

// GET MY BOOKINGS
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    })
      .populate("train")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve bookings",
    });
  }
};

// CANCEL BOOKING
exports.cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { bookingId } = req.params;

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    let cancelledBooking;

    await session.withTransaction(async () => {
      // Only the owner can cancel their confirmed booking
      cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          ...(req.isAdmin ? {} : { user: req.user.id }),
          bookingStatus: "Confirmed",
        },
        {
          $set: { bookingStatus: "Cancelled" },
        },
        {
          new: true,
          session,
        }
      );

      if (!cancelledBooking) {
        throw new Error("BOOKING_NOT_CANCELLABLE");
      }

      // Return cancelled seats to train availability
      const train = await Train.updateOne(
        { _id: cancelledBooking.train },
        {
          $inc: { availableSeats: cancelledBooking.seatsBooked },
        },
        { session }
      );

      if (train.matchedCount !== 1) {
        throw new Error("TRAIN_NOT_FOUND");
      }
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });
  } catch (error) {
    if (error.message === "BOOKING_NOT_CANCELLABLE") {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already cancelled",
      });
    }

    if (error.message === "TRAIN_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Associated train not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to cancel booking",
    });
  } finally {
    await session.endSession();
  }
};