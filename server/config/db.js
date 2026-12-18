const dns = require("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Check whether MongoDB URI exists
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    // Connect to MongoDB Atlas
    const connection = await mongoose.connect(
      process.env.MONGODB_URI
    );

    console.log("================================");
    console.log("RailReserve MongoDB Connected!");
    console.log("Host:", connection.connection.host);
    console.log("Database:", connection.connection.name);
    console.log("================================");

  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
};

module.exports = connectDB;