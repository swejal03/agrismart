
import express from "express";
import { getReports } from "../controllers/reportController.js";
import {
  advisoryAuth,
  advisoryAdmin
} from "../middleware/advisoryAuth.js";

const router = express.Router();

router.get("/", advisoryAuth, advisoryAdmin, getReports);

export default router;
