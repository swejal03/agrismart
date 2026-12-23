
import mongoose from "mongoose";
import GrowthRecord from "../models/GrowthRecord.js";

export const getAllGrowthRecords = async (req, res) => {
  try {
    const { search, healthStatus, growthStage } = req.query;

    const filter = {};

    if (healthStatus && healthStatus !== "All") {
      filter.healthStatus = healthStatus;
    }

    if (growthStage && growthStage !== "All") {
      filter.growthStage = growthStage;
    }

    if (search?.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { growthStage: regex },
        { healthStatus: regex },
        { leafColor: regex },
        { notes: regex },
        { recommendedAction: regex }
      ];
    }

    const records = await GrowthRecord.find(filter)
      .populate("farmer", "name email")
      .populate({
        path: "cropPlan",
        select: "cropName season area landUnit status farm",
        populate: {
          path: "farm"
        }
      })
      .sort({ observationDate: -1, createdAt: -1 })
      .lean();

    const allRecords = await GrowthRecord.find()
      .select("healthStatus growthStage")
      .lean();

    const summary = {
      totalRecords: allRecords.length,
      healthy: allRecords.filter(
        record => record.healthStatus === "Healthy"
      ).length,
      needsAttention: allRecords.filter(
        record => record.healthStatus === "Needs Attention"
      ).length,
      diseased: allRecords.filter(
        record => record.healthStatus === "Diseased"
      ).length,
      growthStages: {
        Germination: allRecords.filter(
          record => record.growthStage === "Germination"
        ).length,
        Seedling: allRecords.filter(
          record => record.growthStage === "Seedling"
        ).length,
        Vegetative: allRecords.filter(
          record => record.growthStage === "Vegetative"
        ).length,
        Flowering: allRecords.filter(
          record => record.growthStage === "Flowering"
        ).length,
        Fruiting: allRecords.filter(
          record => record.growthStage === "Fruiting"
        ).length,
        Maturity: allRecords.filter(
          record => record.growthStage === "Maturity"
        ).length,
        "Harvest-ready": allRecords.filter(
          record => record.growthStage === "Harvest-ready"
        ).length
      }
    };

    return res.status(200).json({
      success: true,
      count: records.length,
      summary,
      records
    });
  } catch (error) {
    console.error("Admin growth monitoring error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch growth monitoring records.",
      error: error.message
    });
  }
};

export const getAdminGrowthRecordById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid growth record ID."
      });
    }

    const record = await GrowthRecord.findById(id)
      .populate("farmer", "name email")
      .populate({
        path: "cropPlan",
        populate: {
          path: "farm"
        }
      });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Growth record not found."
      });
    }

    return res.status(200).json({
      success: true,
      record
    });
  } catch (error) {
    console.error("Admin growth record details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch growth record details.",
      error: error.message
    });
  }
};
