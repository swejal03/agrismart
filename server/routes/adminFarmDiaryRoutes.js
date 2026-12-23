
import express from "express";
import { advisoryAuth } from "../middleware/advisoryAuth.js";

import {
  getAllFarmDiaryEntries,
  getAdminFarmDiaryEntryById
} from "../controllers/adminFarmDiaryController.js";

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

router.get("/", getAllFarmDiaryEntries);
router.get("/:id", getAdminFarmDiaryEntryById);

export default router;
