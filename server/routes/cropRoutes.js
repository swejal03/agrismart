
import express from "express";

import {
  getAllCrops,
  createCrop,
  updateCrop,
  deleteCrop
} from "../controllers/cropController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/roleMiddleware.js";

const router = express.Router();

// All crop management routes require Admin authentication
router.use(authMiddleware, adminOnly);

// Get all crops
router.get("/", getAllCrops);

// Add new crop
router.post("/", createCrop);

// Update crop
router.put("/:id", updateCrop);

// Delete crop
router.delete("/:id", deleteCrop);

export default router;
