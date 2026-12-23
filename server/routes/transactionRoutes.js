
import express from "express";

import {
  getMyTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from "../controllers/transactionController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyTransactions);
router.post("/", createTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
