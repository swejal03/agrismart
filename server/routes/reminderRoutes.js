
import express from "express";

import {
  getMyReminders,
  createReminder,
  updateReminder,
  toggleReminderStatus,
  deleteReminder
} from "../controllers/reminderController.js";

import { advisoryAuth } from "../middleware/advisoryAuth.js";

const router = express.Router();

router.use(advisoryAuth);

router.get("/my", getMyReminders);
router.post("/", createReminder);
router.put("/:id", updateReminder);
router.patch("/:id/status", toggleReminderStatus);
router.delete("/:id", deleteReminder);

export default router;
