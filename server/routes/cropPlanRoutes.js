
import express from "express";

import {
  getMyCropPlans,
  getCropPlanById,
  createCropPlan,
  updateCropPlan,
  deleteCropPlan,
  addCropTask,
  updateCropTask,
  deleteCropTask
} from "../controllers/cropPlanController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyCropPlans);
router.post("/", createCropPlan);

router.get("/:id", getCropPlanById);
router.put("/:id", updateCropPlan);
router.delete("/:id", deleteCropPlan);

router.post("/:id/tasks", addCropTask);
router.patch("/:id/tasks/:taskId", updateCropTask);
router.delete("/:id/tasks/:taskId", deleteCropTask);

export default router;
