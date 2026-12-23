
import express from "express";

import {
  getAllSoils,
  getSoilById,
  createSoil,
  updateSoil,
  deleteSoil,
} from "../controllers/soilController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/roleMiddleware.js";

const router = express.Router();

// All soil management routes require admin authentication
router.use(authMiddleware, adminOnly);

router.get("/", getAllSoils);
router.get("/:id", getSoilById);
router.post("/", createSoil);
router.put("/:id", updateSoil);
router.delete("/:id", deleteSoil);

export default router;
