
import express from "express";

import {
  getAllInventory,
  getAdminInventoryById
} from "../controllers/adminInventoryController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
};

router.use(advisoryAuth);
router.use(adminOnly);

router.get("/", getAllInventory);
router.get("/:id", getAdminInventoryById);

export default router;
