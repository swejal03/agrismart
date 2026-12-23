
import express from "express";

import {
  generateAdvisory,
  getMyAdvisories,
  getAllAdvisories,
  getAdvisoryById
} from "../controllers/cropAdvisoryController.js";

import {
  advisoryAuth,
  advisoryAdmin
} from "../middleware/advisoryAuth.js";

const router = express.Router();

// Farmer: Generate crop advisory
router.post("/generate", advisoryAuth, generateAdvisory);

// Farmer: Get own advisory history
router.get("/my", advisoryAuth, getMyAdvisories);

// Admin: Get all farmers' advisories
router.get("/all", advisoryAuth, advisoryAdmin, getAllAdvisories);

// Farmer/Admin: Get a single advisory
router.get("/:id", advisoryAuth, getAdvisoryById);

export default router;
