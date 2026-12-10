
import mongoose from "mongoose";

const placementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: ["DSA", "Interview", "Aptitude", "HR", "Company"],
      required: true
    },

    level: {
      type: String,
      default: "All Levels"
    },

    link: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

const Placement = mongoose.model("Placement", placementSchema);

export default Placement;
