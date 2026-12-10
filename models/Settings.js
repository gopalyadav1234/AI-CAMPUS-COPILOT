
import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    name: {
      type: String,
      default: "Student"
    },

    email: {
      type: String,
      required: true
    },

    theme: {
      type: String,
      enum: ["Dark", "Light"],
      default: "Dark"
    },

    notifications: {
      study: { type: Boolean, default: true },
      quiz: { type: Boolean, default: true },
      placement: { type: Boolean, default: false },
      email: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
