
import express from "express";

import {
  getCropInformation,
  getCropInformationById,
  createCropInformation,
  updateCropInformation,
  deleteCropInformation
} from "../controllers/cropInformationController.js";

import {
  advisoryAuth,
  advisoryAdmin
} from "../middleware/advisoryAuth.js";

const router = express.Router();

// Both Admin and Farmer can view crop information
router.get("/", advisoryAuth, getCropInformation);
router.get("/:id", advisoryAuth, getCropInformationById);

// Only Admin can manage crop information
router.post("/", advisoryAuth, advisoryAdmin, createCropInformation);
router.put("/:id", advisoryAuth, advisoryAdmin, updateCropInformation);
router.delete("/:id", advisoryAuth, advisoryAdmin, deleteCropInformation);

export default router;
