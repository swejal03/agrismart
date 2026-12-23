
import express from "express";
import {
  getFarmersForReminders,
  getAllReminders,
  createAdminReminder,
  updateAdminReminder,
  deleteAdminReminder
} from "../controllers/adminReminderController.js";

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

router.get("/farmers", getFarmersForReminders);
router.get("/", getAllReminders);
router.post("/", createAdminReminder);
router.put("/:id", updateAdminReminder);
router.delete("/:id", deleteAdminReminder);

export default router;
