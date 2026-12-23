
import express from "express";

import {
  getMyCropProblems,
  getCropProblemById,
  createCropProblem,
  updateCropProblem,
  deleteCropProblem,
  getAllCropProblems,
  adminUpdateCropProblem
} from "../controllers/cropProblemController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";
import cropProblemUpload from "../middleware/cropProblemUpload.js";

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required."
    });
  }

  next();
};

router.use(advisoryAuth);

// Farmer routes
router.get("/my", getMyCropProblems);
router.post("/", cropProblemUpload.single("image"), createCropProblem);
router.get("/:id", getCropProblemById);
router.put("/:id", cropProblemUpload.single("image"), updateCropProblem);
router.delete("/:id", deleteCropProblem);

// Admin routes
router.get("/admin/all", adminOnly, getAllCropProblems);
router.patch(
  "/admin/:id",
  adminOnly,
  adminUpdateCropProblem
);

export default router;
