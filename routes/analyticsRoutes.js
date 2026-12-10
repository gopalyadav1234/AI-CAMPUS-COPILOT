
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getStudyAnalytics,
  getQuizAnalytics
} from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/study", protect, getStudyAnalytics);
router.get("/quiz", protect, getQuizAnalytics);

export default router;
