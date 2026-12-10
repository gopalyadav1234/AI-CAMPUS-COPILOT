
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    default: ""
  },
  answer: {
    type: String,
    default: ""
  },
  feedback: {
    type: String,
    default: ""
  },
  score: {
    type: Number,
    default: 0
  }
});

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    role: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true
    },
    questions: [questionSchema],
    totalScore: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing"
    },
    overallFeedback: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
