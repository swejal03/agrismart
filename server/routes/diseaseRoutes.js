
import express from "express";

import {
  getAllDiseases,
  getDiseaseById,
  createDisease,
  updateDisease,
  deleteDisease
} from "../controllers/diseaseController.js";

import {
  advisoryAuth,
  advisoryAdmin
} from "../middleware/advisoryAuth.js";

const router = express.Router();

// Logged-in farmers and admins can view diseases
router.get("/", advisoryAuth, getAllDiseases);
router.get("/:id", advisoryAuth, getDiseaseById);

// Admin-only operations
router.post("/", advisoryAuth, advisoryAdmin, createDisease);
router.put("/:id", advisoryAuth, advisoryAdmin, updateDisease);
router.delete("/:id", advisoryAuth, advisoryAdmin, deleteDisease);

export default router;
