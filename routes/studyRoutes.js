
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  addStudyPlan,
  getStudyPlans,
  updateStudyPlan,
  deleteStudyPlan
} from "../controllers/studyController.js";

const router = express.Router();

// Naya study plan add karna
router.post("/", protect, addStudyPlan);

// Sabhi study plans fetch karna
router.get("/", protect, getStudyPlans);

// Study plan update karna
router.put("/:id", protect, updateStudyPlan);

// Study plan delete karna
router.delete("/:id", protect, deleteStudyPlan);

export default router;
