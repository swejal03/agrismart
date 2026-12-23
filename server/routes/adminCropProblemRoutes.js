
import express from "express";
import { advisoryAuth } from "../middleware/advisoryAuth.js";

import {
  getAllAdminCropProblems,
  getAdminCropProblemById,
  updateAdminCropProblem
} from "../controllers/adminCropProblemController.js";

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

router.get("/", getAllAdminCropProblems);
router.get("/:id", getAdminCropProblemById);
router.patch("/:id", updateAdminCropProblem);

export default router;
