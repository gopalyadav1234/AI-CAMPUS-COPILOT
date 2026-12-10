
// Mongoose import kiya
import mongoose from "mongoose";

// User ka schema banaya
const userSchema = new mongoose.Schema(

  {
    // Student ka name
    name: {
      type: String,
      required: true,
      trim: true
    },

    // Student ka email
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    // Student ka password
    password: {
      type: String,
      required: true,
      minlength: 6
    },

    // User ka role
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student"
    }

  },

  {
    // Automatically createdAt aur updatedAt add honge
    timestamps: true
  }

);

// User model create kiya
const User = mongoose.model("User", userSchema);

// Model export kiya
export default User;
