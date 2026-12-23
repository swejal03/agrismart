
import express from "express";
import { getAdminDashboard } from "../controllers/adminDashboardController.js";
import {
  advisoryAuth,
  advisoryAdmin
} from "../middleware/advisoryAuth.js";

const router = express.Router();

router.get("/", advisoryAuth, advisoryAdmin, getAdminDashboard);

export default router;
