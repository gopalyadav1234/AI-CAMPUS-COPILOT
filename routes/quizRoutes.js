
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getQuiz,
  submitQuiz
} from "../controllers/quizController.js";

const router = express.Router();

// Quiz questions fetch karna
router.get("/", protect, getQuiz);

// Quiz submit karna
router.post("/submit", protect, submitQuiz);

export default router;
