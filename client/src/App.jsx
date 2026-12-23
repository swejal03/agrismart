
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import FarmerRoute from "./components/FarmerRoute.jsx";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard.jsx";
import ManageFarmers from "./pages/Admin/ManageFarmers.jsx";
import ManageCrops from "./pages/Admin/ManageCrops.jsx";
import ManageSoils from "./pages/Admin/ManageSoils.jsx";
import ManageDiseases from "./pages/Admin/ManageDiseases.jsx";
import ManageAdvisory from "./pages/Admin/ManageAdvisory.jsx";
import ManageCropInformation from "./pages/Admin/ManageCropInformation.jsx";
import Reports from "./pages/Admin/Reports.jsx";

// Farmer Pages
import FarmerDashboard from "./pages/Farmer/FarmerDashboard.jsx";
import MyProfile from "./pages/Farmer/MyProfile.jsx";
import MyFarm from "./pages/Farmer/MyFarm.jsx";
import CropRecommendation from "./pages/Farmer/CropRecommendation.jsx";
import CropInformation from "./pages/Farmer/CropInformation.jsx";
import Weather from "./pages/Farmer/Weather.jsx";
import DiseaseAdvisory from "./pages/Farmer/DiseaseAdvisory.jsx";
import CropPlanning from "./pages/Farmer/CropPlanning.jsx";
import GrowthMonitoring from "./pages/Farmer/GrowthMonitoring.jsx";
import ExpensesIncome from "./pages/Farmer/ExpensesIncome.jsx";
import Inventory from "./pages/Farmer/Inventory.jsx";
import Reminders from "./pages/Farmer/Reminders.jsx";
import FarmDiary from "./pages/Farmer/FarmDiary.jsx";
import ReportCropProblem from "./pages/Farmer/ReportCropProblem.jsx";
import CropPlanManagement from "./pages/Admin/CropPlanManagement.jsx";
import GrowthMonitoringManagement from "./pages/Admin/GrowthMonitoringManagement.jsx";
import ExpensesIncomeManagement from "./pages/Admin/ExpensesIncomeManagement.jsx";
import InventoryManagement from "./pages/Admin/InventoryManagement.jsx";
import ReminderManagement from "./pages/Admin/ReminderManagement.jsx";
import FarmDiaryManagement from "./pages/Admin/FarmDiaryManagement.jsx";
import CropProblemManagement from "./pages/Admin/CropProblemManagement.jsx";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/farmers"
              element={<ManageFarmers />}
            />

            <Route
              path="/admin/crops"
              element={<ManageCrops />}
            />

            <Route
              path="/admin/soils"
              element={<ManageSoils />}
            />

            <Route
              path="/admin/diseases"
              element={<ManageDiseases />}
            />

            <Route
              path="/admin/advisory"
              element={<ManageAdvisory />}
            />

            <Route
              path="/admin/crop-information"
              element={<ManageCropInformation />}
            />

            <Route
              path="/admin/reports"
              element={<Reports />}
            />
          </Route>

          <Route
           path="/admin/crop-plans"
            element={<CropPlanManagement />}
                />

                          <Route
            path="/admin/growth-monitoring"
            element={<GrowthMonitoringManagement />}
          />

                <Route
                  path="/admin/expenses"
                  element={<ExpensesIncomeManagement />}
                />


          <Route
            path="/admin/inventory"
            element={<InventoryManagement />}
          />

          <Route
            path="/admin/reminders"
            element={<ReminderManagement />}
          />


              <Route
                path="/admin/farm-diary"
                element={<FarmDiaryManagement />}
              />

              <Route
                path="/admin/crop-problems"
                element={<CropProblemManagement />}
              />

          {/* Farmer Routes */}
          <Route element={<FarmerRoute />}>
            <Route
              path="/farmer/dashboard"
              element={<FarmerDashboard />}
            />

            <Route
              path="/farmer/profile"
              element={<MyProfile />}
            />

            <Route
              path="/farmer/farm"
              element={<MyFarm />}
            />

            <Route
              path="/farmer/recommendations"
              element={<CropRecommendation />}
            />

            <Route
              path="/farmer/crop-information"
              element={<CropInformation />}
            />

            <Route
              path="/farmer/weather"
              element={<Weather />}
            />

            <Route
              path="/farmer/diseases"
              element={<DiseaseAdvisory />}
            />

            <Route
              path="/farmer/crop-planning"
              element={<CropPlanning />}
            />

            <Route
              path="/farmer/growth-monitoring"
              element={<GrowthMonitoring />}
            />

            <Route
            path="/farmer/expenses"
             element={<ExpensesIncome />}
              />

              <Route
              path="/farmer/inventory"
              element={<Inventory />}
                />

                <Route path="/farmer/reminders" element={<Reminders />} />
              <Route path="/farmer/farm-diary" element={<FarmDiary />} />

              <Route
  path="/farmer/report-problem"
  element={<ReportCropProblem />}
/>

          </Route>

        </Route>

        {/* Fallback Route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
