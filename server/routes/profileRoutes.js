
import express from "express";

import {
  getMyProfile,
  updateMyProfile
} from "../controllers/profileController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

// Get logged-in user's profile
router.get("/", advisoryAuth, getMyProfile);

// Update logged-in user's profile
router.put("/", advisoryAuth, updateMyProfile);

export default router;
