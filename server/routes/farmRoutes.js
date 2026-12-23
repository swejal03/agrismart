
import express from "express";

import {
  getMyFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm
} from "../controllers/farmController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/", getMyFarms);
router.post("/", createFarm);
router.get("/:id", getFarmById);
router.put("/:id", updateFarm);
router.delete("/:id", deleteFarm);

export default router;
