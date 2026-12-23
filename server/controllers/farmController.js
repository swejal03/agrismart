
import mongoose from "mongoose";
import Farm from "../models/Farm.js";

// Get all farms of logged-in farmer
export const getMyFarms = async (req, res) => {
  try {
    const farms = await Farm.find({
      farmer: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: farms.length,
      farms
    });
  } catch (error) {
    console.error("Get farms error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch farms"
    });
  }
};

// Get single farm
export const getFarmById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid farm ID"
      });
    }

    const farm = await Farm.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found"
      });
    }

    return res.status(200).json({
      success: true,
      farm
    });
  } catch (error) {
    console.error("Get farm error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch farm details"
    });
  }
};

// Add new farm
export const createFarm = async (req, res) => {
  try {
    const {
      farmName,
      location,
      village,
      district,
      state,
      landArea,
      landUnit,
      soilType,
      irrigationType,
      waterSource,
      description
    } = req.body;

    if (
      !farmName?.trim() ||
      !location?.trim() ||
      !district?.trim() ||
      !state?.trim() ||
      landArea === undefined ||
      !landUnit ||
      !soilType ||
      !irrigationType ||
      !waterSource
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields"
      });
    }

    if (
      typeof landArea !== "number" ||
      !Number.isFinite(landArea) ||
      landArea <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid land area"
      });
    }

    const farm = await Farm.create({
      farmer: req.user._id,
      farmName,
      location,
      village,
      district,
      state,
      landArea,
      landUnit,
      soilType,
      irrigationType,
      waterSource,
      description
    });

    return res.status(201).json({
      success: true,
      message: "Farm added successfully",
      farm
    });
  } catch (error) {
    console.error("Create farm error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((item) => item.message)
          .join(", ")
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add farm"
    });
  }
};

// Update farm
export const updateFarm = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid farm ID"
      });
    }

    const allowedFields = [
      "farmName",
      "location",
      "village",
      "district",
      "state",
      "landArea",
      "landUnit",
      "soilType",
      "irrigationType",
      "waterSource",
      "description"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (
      updateData.landArea !== undefined &&
      (
        typeof updateData.landArea !== "number" ||
        !Number.isFinite(updateData.landArea) ||
        updateData.landArea <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid land area"
      });
    }

    const farm = await Farm.findOneAndUpdate(
      {
        _id: id,
        farmer: req.user._id
      },
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farm updated successfully",
      farm
    });
  } catch (error) {
    console.error("Update farm error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((item) => item.message)
          .join(", ")
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update farm"
    });
  }
};

// Delete farm
export const deleteFarm = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid farm ID"
      });
    }

    const farm = await Farm.findOneAndDelete({
      _id: id,
      farmer: req.user._id
    });

    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farm deleted successfully"
    });
  } catch (error) {
    console.error("Delete farm error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete farm"
    });
  }
};
