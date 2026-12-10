
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    // Resume ko logged-in user se connect karna
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Personal information
    fullName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      default: ""
    },
    address: {
      type: String,
      default: ""
    },

    // Professional information
    role: {
      type: String,
      default: ""
    },
    summary: {
      type: String,
      default: ""
    },

    // Education details
    education: {
      type: String,
      default: ""
    },

    // Skills ko array mein store karna
    skills: {
      type: [String],
      default: []
    },

    // Work experience
    experience: {
      type: String,
      default: ""
    },

    // Projects
    projects: {
      type: String,
      default: ""
    },

    // Additional information
    courses: {
      type: [String],
      default: []
    },
    languages: {
      type: [String],
      default: []
    },
    hobbies: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
