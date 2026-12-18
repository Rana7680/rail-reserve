
require("dotenv").config();

const connectDB = require("../config/db");
const mongoose = require("mongoose");
const Train = require("../models/Train");

const getJourneyDate = (daysFromToday) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

const sampleRoutes = [
  {
    trainNumber: "12711",
    trainName: "Pinakini Express",
    source: "Vijayawada",
    destination: "Chennai",
    departureTime: "06:10",
    arrivalTime: "14:10",
    availableSeats: 120,
    fare: 450,
    travelDate: getJourneyDate(2)
  },
  {
    trainNumber: "12839",
    trainName: "Chennai Superfast Express",
    source: "Vijayawada",
    destination: "Chennai",
    departureTime: "09:30",
    arrivalTime: "17:15",
    availableSeats: 85,
    fare: 550,
    travelDate: getJourneyDate(2)
  },
  {
    trainNumber: "16004",
    trainName: "Express Demonstration Train",
    source: "Vijayawada",
    destination: "Chennai",
    departureTime: "20:00",
    arrivalTime: "05:30",
    availableSeats: 60,
    fare: 650,
    travelDate: getJourneyDate(2)
  },
  {
    trainNumber: "12712",
    trainName: "Pinakini Express",
    source: "Vijayawada",
    destination: "Chennai",
    departureTime: "06:10",
    arrivalTime: "14:10",
    availableSeats: 100,
    fare: 450,
    travelDate: getJourneyDate(3)
  },
  {
    trainNumber: "12703",
    trainName: "Howrah Superfast Express",
    source: "Visakhapatnam",
    destination: "Hyderabad",
    departureTime: "20:15",
    arrivalTime: "09:30",
    availableSeats: 110,
    fare: 720,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17481",
    trainName: "Tirupati Express",
    source: "Tirupati",
    destination: "Hyderabad",
    departureTime: "05:40",
    arrivalTime: "16:20",
    availableSeats: 95,
    fare: 680,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17239",
    trainName: "Simhapuri Express",
    source: "Guntur",
    destination: "Chennai",
    departureTime: "14:20",
    arrivalTime: "21:35",
    availableSeats: 125,
    fare: 390,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17235",
    trainName: "Narasapur - Nagarsol Express",
    source: "Rajahmundry",
    destination: "Hyderabad",
    departureTime: "21:10",
    arrivalTime: "07:55",
    availableSeats: 88,
    fare: 610,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17230",
    trainName: "Sabari Express",
    source: "Vijayawada",
    destination: "Hyderabad",
    departureTime: "18:45",
    arrivalTime: "03:35",
    availableSeats: 140,
    fare: 420,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "22717",
    trainName: "Visakhapatnam - Vijayawada Intercity",
    source: "Visakhapatnam",
    destination: "Vijayawada",
    departureTime: "06:20",
    arrivalTime: "15:30",
    availableSeats: 150,
    fare: 360,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "12733",
    trainName: "Narayana Aditya Express",
    source: "Nellore",
    destination: "Tirupati",
    departureTime: "08:15",
    arrivalTime: "12:10",
    availableSeats: 105,
    fare: 180,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17205",
    trainName: "Amaravati Express",
    source: "Tirupati",
    destination: "Vijayawada",
    departureTime: "19:05",
    arrivalTime: "04:25",
    availableSeats: 130,
    fare: 510,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "RR001",
    trainName: "Vijayawada - Tirupati Express",
    source: "Vijayawada",
    destination: "Tirupati",
    departureTime: "07:30",
    arrivalTime: "15:45",
    availableSeats: 120,
    fare: 480,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17248",
    trainName: "Visakha Express",
    source: "Secunderabad",
    destination: "Visakhapatnam",
    departureTime: "17:20",
    arrivalTime: "06:55",
    availableSeats: 115,
    fare: 690,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "12717",
    trainName: "Ratnachal Express",
    source: "Vijayawada",
    destination: "Visakhapatnam",
    departureTime: "07:15",
    arrivalTime: "12:45",
    availableSeats: 160,
    fare: 330,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "17405",
    trainName: "Krishna Express",
    source: "Adilabad",
    destination: "Tirupati",
    departureTime: "09:30",
    arrivalTime: "22:40",
    availableSeats: 75,
    fare: 780,
    travelDate: getJourneyDate(7)
  },
  {
    trainNumber: "12737",
    trainName: "Gowthami Express",
    source: "Kakinada",
    destination: "Secunderabad",
    departureTime: "17:45",
    arrivalTime: "06:20",
    availableSeats: 92,
    fare: 570,
    travelDate: getJourneyDate(7)
  }
];

const majorCityRoutes = [
  ["New Delhi", "Mumbai", 1450, "16:00", "10:00", "17:30", "11:30"],
  ["New Delhi", "Jaipur", 520, "06:00", "11:00", "16:00", "21:00"],
  ["New Delhi", "Lucknow", 650, "07:00", "14:00", "15:00", "22:00"],
  ["New Delhi", "Varanasi", 900, "18:00", "07:00", "19:00", "08:00"],
  ["New Delhi", "Patna", 1100, "17:00", "08:00", "18:00", "09:00"],
  ["New Delhi", "Chandigarh", 450, "06:30", "10:00", "16:30", "20:00"],
  ["New Delhi", "Amritsar", 700, "07:30", "15:00", "16:00", "23:30"],
  ["Mumbai", "Pune", 350, "06:00", "10:00", "17:00", "21:00"],
  ["Mumbai", "Ahmedabad", 650, "06:30", "13:00", "15:00", "21:30"],
  ["Mumbai", "Goa", 850, "19:00", "08:00", "19:30", "08:30"],
  ["Mumbai", "Bengaluru", 1100, "20:00", "12:00", "18:00", "10:00"],
  ["Mumbai", "Hyderabad", 900, "18:30", "08:30", "19:30", "09:30"],
  ["Mumbai", "Nagpur", 800, "07:00", "18:00", "19:00", "06:00"],
  ["Mumbai", "Surat", 400, "07:00", "11:00", "16:00", "20:00"],
  ["Chennai", "Bengaluru", 500, "06:00", "12:00", "16:00", "22:00"],
  ["Chennai", "Hyderabad", 850, "19:00", "08:00", "19:30", "08:30"],
  ["Chennai", "Kochi", 750, "07:00", "18:00", "19:00", "06:00"],
  ["Chennai", "Madurai", 450, "06:30", "14:00", "15:30", "23:00"],
  ["Chennai", "Thiruvananthapuram", 900, "17:30", "07:30", "18:30", "08:30"],
  ["Chennai", "Coimbatore", 500, "07:30", "14:00", "15:00", "21:30"],
  ["Kolkata", "Bhubaneswar", 500, "06:00", "12:00", "15:00", "21:00"],
  ["Kolkata", "Patna", 700, "07:00", "16:00", "17:00", "02:00"],
  ["Kolkata", "Guwahati", 950, "18:00", "09:00", "17:00", "08:00"],
  ["Kolkata", "Varanasi", 800, "19:00", "08:00", "18:00", "07:00"],
  ["Bengaluru", "Hyderabad", 650, "06:00", "14:00", "15:00", "23:00"],
  ["Bengaluru", "Mysuru", 250, "07:00", "10:00", "17:00", "20:00"],
  ["Hyderabad", "Vijayawada", 450, "06:30", "12:00", "16:00", "21:30"],
  ["Hyderabad", "Nagpur", 650, "07:00", "16:00", "17:00", "02:00"],
  ["Hyderabad", "Pune", 700, "18:00", "07:00", "19:00", "08:00"],
  ["Bhubaneswar", "Visakhapatnam", 550, "06:00", "13:00", "15:00", "22:00"],
  ["Visakhapatnam", "Chennai", 750, "17:00", "06:00", "18:00", "07:00"],
  ["Vijayawada", "Bengaluru", 700, "18:00", "08:00", "17:00", "07:00"],
  ["Lucknow", "Varanasi", 400, "07:00", "12:00", "15:00", "20:00"],
  ["Jaipur", "Ahmedabad", 650, "06:00", "14:00", "16:00", "00:00"],
  ["Patna", "Varanasi", 450, "07:00", "12:00", "15:00", "20:00"],
  ["Pune", "Goa", 600, "18:00", "06:00", "19:00", "07:00"],
  ["Kochi", "Thiruvananthapuram", 300, "07:00", "11:00", "15:00", "19:00"]
];

const routeMap = new Map();

const addRoute = (source, destination, fare) => {
  const [first, second] = [source, destination].sort();
  const key = `${first}\u0000${second}`;

  if (!routeMap.has(key)) {
    routeMap.set(key, {
      source: first,
      destination: second,
      fare: Number(fare) || 450
    });
  }
};

for (const train of sampleRoutes) {
  addRoute(train.source, train.destination, train.fare);
}

for (const [source, destination, fare] of majorCityRoutes) {
  addRoute(source, destination, fare);
}

const cities = new Set();
for (const route of routeMap.values()) {
  cities.add(route.source);
  cities.add(route.destination);
}

const cityNames = Array.from(cities).sort();
for (let sourceIndex = 0; sourceIndex < cityNames.length; sourceIndex += 1) {
  for (
    let destinationIndex = sourceIndex + 1;
    destinationIndex < cityNames.length;
    destinationIndex += 1
  ) {
    addRoute(cityNames[sourceIndex], cityNames[destinationIndex], 450);
  }
}

const seedTrains = async () => {
  try {
    await connectDB();

    const firstDate = getJourneyDate(0);
    const endDate = getJourneyDate(15);
    const existingTrains = await Train.find({
      travelDate: { $gte: firstDate, $lt: endDate }
    })
      .select("trainNumber source destination travelDate")
      .lean();
    const trainCounts = new Map();
    const trainNumbersByRouteDate = new Map();
    const getRouteDateKey = (source, destination, date) =>
      `${date.toISOString().slice(0, 10)}\u0000${source}\u0000${destination}`;

    for (const train of existingTrains) {
      const key = getRouteDateKey(
        train.source,
        train.destination,
        train.travelDate
      );
      trainCounts.set(key, (trainCounts.get(key) || 0) + 1);

      if (!trainNumbersByRouteDate.has(key)) {
        trainNumbersByRouteDate.set(key, new Set());
      }

      trainNumbersByRouteDate.get(key).add(train.trainNumber);
    }

    const departures = [
      ["05:30", "12:30"],
      ["09:00", "16:00"],
      ["14:30", "21:30"],
      ["20:00", "03:00"]
    ];
    const operations = [];

    for (let dayOffset = 0; dayOffset < 15; dayOffset += 1) {
      const travelDate = getJourneyDate(dayOffset);

      for (const [routeIndex, route] of Array.from(routeMap.values()).entries()) {
        const directions = [
          [route.source, route.destination],
          [route.destination, route.source]
        ];

        for (const [directionIndex, [source, destination]] of directions.entries()) {
          const key = getRouteDateKey(source, destination, travelDate);
          const trainNumbers = trainNumbersByRouteDate.get(key) || new Set();
          let count = trainCounts.get(key) || 0;

          for (let slot = 0; slot < departures.length && count < 4; slot += 1) {
            const trainNumber = `RR${String(
              2000 + routeIndex * 8 + directionIndex * 4 + slot
            ).padStart(4, "0")}`;

            if (trainNumbers.has(trainNumber)) {
              continue;
            }

            const [departureTime, arrivalTime] = departures[slot];
            operations.push({
              updateOne: {
                filter: { trainNumber, travelDate },
                update: {
                  $setOnInsert: {
                    trainNumber,
                    trainName: `${source} - ${destination} Sample Express ${slot + 1}`,
                    source,
                    destination,
                    departureTime,
                    arrivalTime,
                    availableSeats: 120,
                    fare: route.fare + slot * 75,
                    travelDate
                  }
                },
                upsert: true
              }
            });
            trainNumbers.add(trainNumber);
            count += 1;
          }

          trainCounts.set(key, count);
          trainNumbersByRouteDate.set(key, trainNumbers);
        }
      }
    }

    if (operations.length > 0) {
      const result = await Train.bulkWrite(operations, { ordered: false });
      console.log(`${result.upsertedCount} sample train schedules added.`);
    } else {
      console.log("All sample routes already have four trains per direction.");
    }
  } catch (error) {
    console.error("Train seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedTrains();
