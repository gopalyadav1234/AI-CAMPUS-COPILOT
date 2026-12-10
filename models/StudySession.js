
import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    studyPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyPlan",
      required: true
    },
    startedAt: {
      type: Date,
      required: true
    },
    endedAt: {
      type: Date,
      default: null
    },
    pauseStartedAt: {
      type: Date,
      default: null
    },
    totalPausedMs: {
      type: Number,
      default: 0
    },
    durationSeconds: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["running", "paused", "completed"],
      default: "running"
    }
  },
  {
    timestamps: true
  }
);

const StudySession = mongoose.model(
  "StudySession",
  studySessionSchema
);

export default StudySession;
