
import express from "express";

import {
  getAllCropPlans,
  getAdminCropPlanById,
  updateAdminCropPlanStatus
} from "../controllers/adminCropPlanController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required."
    });
  }

  next();
};

router.use(advisoryAuth);
router.use(adminOnly);

router.get("/", getAllCropPlans);
router.get("/:id", getAdminCropPlanById);
router.patch("/:id/status", updateAdminCropPlanStatus);

export default router;
