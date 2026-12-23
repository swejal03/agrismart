
import express from "express";

import {
  getAllGrowthRecords,
  getAdminGrowthRecordById
} from "../controllers/adminGrowthMonitoringController.js";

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

router.get("/", getAllGrowthRecords);
router.get("/:id", getAdminGrowthRecordById);

export default router;
