
import express from "express";

import {
  getAllFarmers,
  updateFarmerStatus,
  deleteFarmer,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require Admin authentication
router.use(authMiddleware, adminOnly);

// Get all farmers
router.get("/farmers", getAllFarmers);

// Activate / Deactivate farmer
router.patch("/farmers/:id/status", updateFarmerStatus);

// Delete farmer
router.delete("/farmers/:id", deleteFarmer);

export default router;
