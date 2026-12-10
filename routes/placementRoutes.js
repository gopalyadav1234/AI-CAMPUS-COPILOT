
import express from "express";

import {
  addPlacement,
  getPlacements,
  updatePlacement,
  deletePlacement
} from "../controllers/placementController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Placement resources fetch karna
router.get("/", protect, getPlacements);

// New resource add karna
router.post("/", protect, addPlacement);

// Resource update karna
router.put("/:id", protect, updatePlacement);

// Resource delete karna
router.delete("/:id", protect, deletePlacement);

export default router;
