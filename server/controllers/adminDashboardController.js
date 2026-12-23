
import User from "../models/User.js";
import Crop from "../models/Crop.js";
import CropAdvisory from "../models/CropAdvisory.js";
import Disease from "../models/Disease.js";
import Activity from "../models/Activity.js";

// GET /api/admin-dashboard
export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalFarmers,
      totalCrops,
      recommendationResult,
      totalDiseases,
      recentActivities
    ] = await Promise.all([
      User.countDocuments({ role: "farmer" }),
      Crop.countDocuments(),
      CropAdvisory.aggregate([
        {
          $project: {
            recommendationCount: {
              $size: { $ifNull: ["$recommendations", []] }
            }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$recommendationCount" }
          }
        }
      ]),
      Disease.countDocuments(),
      Activity.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("farmerName action description entityType createdAt")
        .lean()
    ]);

    const totalRecommendations =
      recommendationResult.length > 0
        ? recommendationResult[0].total
        : 0;

    return res.status(200).json({
      success: true,
      statistics: {
        totalFarmers,
        totalCrops,
        totalRecommendations,
        totalDiseases
      },
      activities: recentActivities
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard data."
    });
  }
};
