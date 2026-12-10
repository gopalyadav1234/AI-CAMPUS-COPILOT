
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  startTimer,
  pauseTimer,
  resumeTimer,
  stopTimer,
  getActiveSession
} from "../controllers/studySessionController.js";

const router = express.Router();

router.post("/start", protect, startTimer);

router.get("/active", protect, getActiveSession);

router.put("/pause/:id", protect, pauseTimer);

router.put("/resume/:id", protect, resumeTimer);

router.put("/stop/:id", protect, stopTimer);

export default router;
