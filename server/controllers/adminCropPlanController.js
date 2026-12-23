
import mongoose from "mongoose";
import CropPlan from "../models/CropPlan.js";

export const getAllCropPlans = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { cropName: searchRegex },
        { season: searchRegex }
      ];
    }

    const plans = await CropPlan.find(filter)
      .populate("farmer", "name email")
      .populate("farm")
      .populate("cropInformation")
      .sort({ createdAt: -1 })
      .lean();

    const allPlans = await CropPlan.find()
      .select("status tasks")
      .lean();

    const summary = {
      totalPlans: allPlans.length,
      planned: allPlans.filter(p => p.status === "Planned").length,
      planted: allPlans.filter(p => p.status === "Planted").length,
      growing: allPlans.filter(p => p.status === "Growing").length,
      harvested: allPlans.filter(p => p.status === "Harvested").length,
      cancelled: allPlans.filter(p => p.status === "Cancelled").length,
      totalTasks: allPlans.reduce(
        (total, plan) => total + (plan.tasks?.length || 0),
        0
      ),
      completedTasks: allPlans.reduce(
        (total, plan) =>
          total + (plan.tasks || []).filter(
            task => task.status === "Completed"
          ).length,
        0
      )
    };

    return res.status(200).json({
      success: true,
      count: plans.length,
      summary,
      plans
    });
  } catch (error) {
    console.error("Admin get crop plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch crop plans.",
      error: error.message
    });
  }
};

export const getAdminCropPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop plan ID."
      });
    }

    const plan = await CropPlan.findById(id)
      .populate("farmer", "name email")
      .populate("farm")
      .populate("cropInformation");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Crop plan not found."
      });
    }

    return res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    console.error("Admin get crop plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch crop plan.",
      error: error.message
    });
  }
};

export const updateAdminCropPlanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Planned",
      "Planted",
      "Growing",
      "Harvested",
      "Cancelled"
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop plan ID."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid crop plan status."
      });
    }

    const plan = await CropPlan.findByIdAndUpdate(
      id,
      { $set: { status } },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("farmer", "name email")
      .populate("farm");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Crop plan not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Crop plan status updated successfully.",
      plan
    });
  } catch (error) {
    console.error("Admin update crop plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update crop plan status.",
      error: error.message
    });
  }
};
