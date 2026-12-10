
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  startInterview,
  submitInterviewAnswer
} from "../controllers/interviewController.js";

const router = express.Router();

// Interview start karna
router.post("/start", protect, startInterview);

// Answer submit karna
router.post("/answer", protect, submitInterviewAnswer);

export default router;
