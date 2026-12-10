
import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      enum: ["DSA", "DBMS", "JavaScript", "Operating Systems"],
      required: true
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true
    },
    questionText: {
      type: String,
      required: true
    },
    options: {
      type: [String],
      required: true
    },
    correctAnswer: {
      type: String,
      required: true
    },
    explanation: {
      type: String,
      default: ""
    },
    marks: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true
  }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
