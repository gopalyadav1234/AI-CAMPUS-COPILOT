
import express from "express";

import {
  createResume,
  getResume,
  updateResume
} from "../controllers/resumeController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Resume create karna
router.post("/", protect, createResume);

// Resume fetch karna
router.get("/", protect, getResume);

// Resume update karna
router.put("/", protect, updateResume);

export default router;
