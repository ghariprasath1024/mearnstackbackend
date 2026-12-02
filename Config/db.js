const mongoose = require("mongoose");

const connectDB = async () => {
  const { MONGO_URL } = process.env;
  if (!MONGO_URL) {
    throw new Error("MONGO_URL is not configured.");
  }

  await mongoose.connect(MONGO_URL);
  console.log(`MongoDB connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
};

module.exports = connectDB;