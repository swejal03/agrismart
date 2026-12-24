
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import cropRoutes from "./routes/cropRoutes.js";
import soilRoutes from "./routes/soilRoutes.js";
import diseaseRoutes from "./routes/diseaseRoutes.js";
import cropAdvisoryRoutes from "./routes/cropAdvisoryRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import farmRoutes from "./routes/farmRoutes.js";
import cropInformationRoutes from "./routes/cropInformationRoutes.js";
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import cropPlanRoutes from "./routes/cropPlanRoutes.js";
import growthMonitoringRoutes from "./routes/growthMonitoringRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";
import farmDiaryRoutes from "./routes/farmDiaryRoutes.js";
import cropProblemRoutes from "./routes/cropProblemRoutes.js";
import path from "path";
import adminCropPlanRoutes from "./routes/adminCropPlanRoutes.js";
import adminGrowthMonitoringRoutes from "./routes/adminGrowthMonitoringRoutes.js";
import adminExpenseRoutes from "./routes/adminExpenseRoutes.js";
import adminInventoryRoutes from "./routes/adminInventoryRoutes.js";
import adminReminderRoutes from "./routes/adminReminderRoutes.js";
import adminFarmDiaryRoutes from "./routes/adminFarmDiaryRoutes.js";
import adminCropProblemRoutes from "./routes/adminCropProblemRoutes.js";
dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://agrismart-ruby-one.vercel.app"
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));

app.use(express.json());


// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AgriSmart Backend is Running"
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/soils", soilRoutes);
app.use("/api/diseases", diseaseRoutes);
app.use("/api/advisory", cropAdvisoryRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/crop-information", cropInformationRoutes);
app.use("/api/admin-dashboard", adminDashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/crop-plans", cropPlanRoutes);
app.use("/api/growth-monitoring", growthMonitoringRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/farm-diary", farmDiaryRoutes);
app.use("/api/crop-problems", cropProblemRoutes);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/api/admin/crop-plans", adminCropPlanRoutes);
app.use("/api/admin/growth-monitoring", adminGrowthMonitoringRoutes);
app.use("/api/admin/expenses", adminExpenseRoutes);
app.use("/api/admin/inventory", adminInventoryRoutes);
app.use("/api/admin/reminders", adminReminderRoutes);
app.use("/api/admin/farm-diary", adminFarmDiaryRoutes);
app.use("/api/admin/crop-problems", adminCropProblemRoutes);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Server Error:", error.message);
    process.exit(1);
  }
};

startServer();
