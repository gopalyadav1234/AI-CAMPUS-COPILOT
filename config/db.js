
// Mongoose import kiya
import mongoose from "mongoose";

// Database connect karne ka function
const connectDB = async () => {
  try {
    // MongoDB se connection
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.log("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

// Function export kiya
export default connectDB;
