
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getSettings,
  updateSettings
} from "../controllers/settingsController.js";

const router = express.Router();

// Settings fetch karna
router.get("/", protect, getSettings);

// Settings update karna
router.put("/", protect, updateSettings);

export default router;
