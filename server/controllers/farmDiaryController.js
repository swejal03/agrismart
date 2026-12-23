
import mongoose from "mongoose";
import FarmDiary from "../models/FarmDiary.js";

const getFarmerId = (req) => req.user?._id || req.user?.id;

const allowedActivities = [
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

const allowedWeather = [
  "Sunny",
  "Cloudy",
  "Rainy",
  "Windy",
  "Humid",
  "Other"
];

const isValidDate = (value) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  !Number.isNaN(new Date(value).getTime());

const validateText = (value, maxLength) =>
  typeof value === "string" && value.length <= maxLength;

// GET: All diary entries of logged-in farmer
export const getMyDiaryEntries = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);

    if (!farmerId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const entries = await FarmDiary.find({ farmer: farmerId })
      .sort({ activityDate: -1, createdAt: -1 });

    const totalExpenses = entries.reduce(
      (sum, entry) => sum + Number(entry.expense || 0),
      0
    );

    const activityCounts = {};

    entries.forEach((entry) => {
      activityCounts[entry.activityType] =
        (activityCounts[entry.activityType] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      entries,
      summary: {
        totalEntries: entries.length,
        totalExpenses,
        activityTypes: Object.keys(activityCounts).length
      }
    });
  } catch (error) {
    console.error("Get farm diary error:", error);

    return res.status(500).json({
      message: "Unable to fetch farm diary entries."
    });
  }
};

// GET: One diary entry
export const getDiaryEntryById = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid diary entry ID."
      });
    }

    const entry = await FarmDiary.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!entry) {
      return res.status(404).json({
        message: "Diary entry not found."
      });
    }

    return res.status(200).json({
      success: true,
      entry
    });
  } catch (error) {
    console.error("Get diary entry error:", error);

    return res.status(500).json({
      message: "Unable to fetch diary entry."
    });
  }
};

// POST: Create diary entry
export const createDiaryEntry = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);

    const {
      title,
      cropName,
      activityType,
      activityDate,
      weather,
      description,
      expense,
      notes
    } = req.body;

    if (!farmerId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 100
    ) {
      return res.status(400).json({
        message: "Title must contain between 3 and 100 characters."
      });
    }

    if (!allowedActivities.includes(activityType)) {
      return res.status(400).json({
        message: "Please select a valid activity type."
      });
    }

    if (!isValidDate(activityDate)) {
      return res.status(400).json({
        message: "Please provide a valid activity date."
      });
    }

    if (weather && !allowedWeather.includes(weather)) {
      return res.status(400).json({
        message: "Please select a valid weather condition."
      });
    }

    if (cropName !== undefined && !validateText(cropName, 80)) {
      return res.status(400).json({
        message: "Crop name must be text and cannot exceed 80 characters."
      });
    }

    if (
      description !== undefined &&
      !validateText(description, 1500)
    ) {
      return res.status(400).json({
        message: "Description cannot exceed 1500 characters."
      });
    }

    if (notes !== undefined && !validateText(notes, 1000)) {
      return res.status(400).json({
        message: "Notes cannot exceed 1000 characters."
      });
    }

    const parsedExpense = Number(expense ?? 0);

    if (
      !Number.isFinite(parsedExpense) ||
      parsedExpense < 0
    ) {
      return res.status(400).json({
        message: "Expense must be a valid non-negative number."
      });
    }

    const entry = await FarmDiary.create({
      farmer: farmerId,
      title: title.trim(),
      cropName: cropName?.trim() || "",
      activityType,
      activityDate: new Date(activityDate),
      weather: weather || "Other",
      description: description?.trim() || "",
      expense: parsedExpense,
      notes: notes?.trim() || ""
    });

    return res.status(201).json({
      success: true,
      message: "Farm diary entry created successfully.",
      entry
    });
  } catch (error) {
    console.error("Create diary entry error:", error);

    return res.status(500).json({
      message: "Unable to create diary entry."
    });
  }
};

// PUT: Update diary entry
export const updateDiaryEntry = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid diary entry ID."
      });
    }

    const entry = await FarmDiary.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!entry) {
      return res.status(404).json({
        message: "Diary entry not found."
      });
    }

    const {
      title,
      cropName,
      activityType,
      activityDate,
      weather,
      description,
      expense,
      notes
    } = req.body;

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 100
      ) {
        return res.status(400).json({
          message: "Title must contain between 3 and 100 characters."
        });
      }

      entry.title = title.trim();
    }

    if (cropName !== undefined) {
      if (!validateText(cropName, 80)) {
        return res.status(400).json({
          message: "Crop name cannot exceed 80 characters."
        });
      }

      entry.cropName = cropName.trim();
    }

    if (activityType !== undefined) {
      if (!allowedActivities.includes(activityType)) {
        return res.status(400).json({
          message: "Invalid activity type."
        });
      }

      entry.activityType = activityType;
    }

    if (activityDate !== undefined) {
      if (!isValidDate(activityDate)) {
        return res.status(400).json({
          message: "Invalid activity date."
        });
      }

      entry.activityDate = new Date(activityDate);
    }

    if (weather !== undefined) {
      if (!allowedWeather.includes(weather)) {
        return res.status(400).json({
          message: "Invalid weather condition."
        });
      }

      entry.weather = weather;
    }

    if (description !== undefined) {
      if (!validateText(description, 1500)) {
        return res.status(400).json({
          message: "Description cannot exceed 1500 characters."
        });
      }

      entry.description = description.trim();
    }

    if (expense !== undefined) {
      const parsedExpense = Number(expense);

      if (!Number.isFinite(parsedExpense) || parsedExpense < 0) {
        return res.status(400).json({
          message: "Expense must be a valid non-negative number."
        });
      }

      entry.expense = parsedExpense;
    }

    if (notes !== undefined) {
      if (!validateText(notes, 1000)) {
        return res.status(400).json({
          message: "Notes cannot exceed 1000 characters."
        });
      }

      entry.notes = notes.trim();
    }

    await entry.save();

    return res.status(200).json({
      success: true,
      message: "Farm diary entry updated successfully.",
      entry
    });
  } catch (error) {
    console.error("Update diary entry error:", error);

    return res.status(500).json({
      message: "Unable to update diary entry."
    });
  }
};

// DELETE: Delete diary entry
export const deleteDiaryEntry = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid diary entry ID."
      });
    }

    const entry = await FarmDiary.findOneAndDelete({
      _id: id,
      farmer: farmerId
    });

    if (!entry) {
      return res.status(404).json({
        message: "Diary entry not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farm diary entry deleted successfully."
    });
  } catch (error) {
    console.error("Delete diary entry error:", error);

    return res.status(500).json({
      message: "Unable to delete diary entry."
    });
  }
};
