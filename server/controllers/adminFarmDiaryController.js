
import mongoose from "mongoose";
import FarmDiary from "../models/FarmDiary.js";

const activityTypes = [
  "Soil Preparation",
  "Sowing",
  "Irrigation",
  "Fertilizer",
  "Pesticide",
  "Weeding",
  "Pruning",
  "Crop Monitoring",
  "Harvesting",
  "Equipment Maintenance",
  "Other"
];

const weatherTypes = [
  "Sunny",
  "Cloudy",
  "Rainy",
  "Windy",
  "Humid",
  "Other"
];

// GET all farmers' diary entries
export const getAllFarmDiaryEntries = async (req, res) => {
  try {
    const {
      search = "",
      activityType = "",
      weather = "",
      startDate = "",
      endDate = "",
      farmerId = ""
    } = req.query;

    const filter = {};

    if (activityTypes.includes(activityType)) {
      filter.activityType = activityType;
    }

    if (weatherTypes.includes(weather)) {
      filter.weather = weather;
    }

    if (farmerId && mongoose.Types.ObjectId.isValid(farmerId)) {
      filter.farmer = farmerId;
    }

    if (startDate || endDate) {
      filter.activityDate = {};

      if (startDate) {
        const start = new Date(startDate);
        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date."
          });
        }
        start.setHours(0, 0, 0, 0);
        filter.activityDate.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);
        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date."
          });
        }
        end.setHours(23, 59, 59, 999);
        filter.activityDate.$lte = end;
      }
    }

    let entries = await FarmDiary.find(filter)
      .populate("farmer", "name email phone")
      .sort({ activityDate: -1, createdAt: -1 })
      .lean();

    // Search farmer details and diary content
    if (search.trim()) {
      const term = search.trim().toLowerCase();

      entries = entries.filter((entry) => {
        const farmerName = entry.farmer?.name || "";
        const farmerEmail = entry.farmer?.email || "";

        return (
          entry.title?.toLowerCase().includes(term) ||
          entry.cropName?.toLowerCase().includes(term) ||
          entry.activityType?.toLowerCase().includes(term) ||
          entry.description?.toLowerCase().includes(term) ||
          entry.notes?.toLowerCase().includes(term) ||
          farmerName.toLowerCase().includes(term) ||
          farmerEmail.toLowerCase().includes(term)
        );
      });
    }

    const summary = {
      totalEntries: entries.length,
      totalExpenses: entries.reduce(
        (total, entry) => total + (Number(entry.expense) || 0),
        0
      ),
      activityTypes: new Set(
        entries.map((entry) => entry.activityType)
      ).size,
      farmerCount: new Set(
        entries
          .map((entry) => entry.farmer?._id?.toString())
          .filter(Boolean)
      ).size
    };

    return res.status(200).json({
      success: true,
      count: entries.length,
      summary,
      entries
    });
  } catch (error) {
    console.error("Admin Farm Diary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch farm diary entries.",
      error: error.message
    });
  }
};

// GET one diary entry
export const getAdminFarmDiaryEntryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid diary entry ID."
      });
    }

    const entry = await FarmDiary.findById(id)
      .populate("farmer", "name email phone location")
      .lean();

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "Farm diary entry not found."
      });
    }

    return res.status(200).json({
      success: true,
      entry
    });
  } catch (error) {
    console.error("Admin Farm Diary Detail Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch diary entry.",
      error: error.message
    });
  }
};
