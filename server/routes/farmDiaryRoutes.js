
import express from "express";

import {
  getMyDiaryEntries,
  getDiaryEntryById,
  createDiaryEntry,
  updateDiaryEntry,
  deleteDiaryEntry
} from "../controllers/farmDiaryController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyDiaryEntries);
router.post("/", createDiaryEntry);
router.get("/:id", getDiaryEntryById);
router.put("/:id", updateDiaryEntry);
router.delete("/:id", deleteDiaryEntry);

export default router;
