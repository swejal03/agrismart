
import express from "express";

import {
  getMyGrowthRecords,
  getGrowthRecordsByCrop,
  createGrowthRecord,
  updateGrowthRecord,
  deleteGrowthRecord
} from "../controllers/growthMonitoringController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyGrowthRecords);

router.get("/crop/:cropPlanId", getGrowthRecordsByCrop);

router.post("/", createGrowthRecord);

router.put("/:id", updateGrowthRecord);

router.delete("/:id", deleteGrowthRecord);

export default router;
