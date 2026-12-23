
import express from "express";

import {
  getMyInventory,
  createInventoryItem,
  updateInventoryItem,
  adjustInventoryStock,
  deleteInventoryItem
} from "../controllers/inventoryController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyInventory);
router.post("/", createInventoryItem);
router.patch("/:id/stock", adjustInventoryStock);
router.put("/:id", updateInventoryItem);
router.delete("/:id", deleteInventoryItem);

export default router;
