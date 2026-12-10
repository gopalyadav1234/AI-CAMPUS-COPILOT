
import express from "express";

import {
  addResource,
  getResources,
  updateResource,
  deleteResource
} from "../controllers/resourceController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Resources fetch karna
router.get("/", protect, getResources);

// New resource add karna
router.post("/", protect, addResource);

// Resource update karna
router.put("/:id", protect, updateResource);

// Resource delete karna
router.delete("/:id", protect, deleteResource);

export default router;
