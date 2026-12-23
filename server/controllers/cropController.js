
import Crop from "../models/Crop.js";
import mongoose from "mongoose";

// @desc    Get all crops
// @route   GET /api/crops
// @access  Admin
export const getAllCrops = async (req, res) => {
  try {
    const crops = await Crop.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: crops.length,
      crops
    });

  } catch (error) {
    console.error("Get Crops Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch crops."
    });
  }
};


// @desc    Add new crop
// @route   POST /api/crops
// @access  Admin
export const createCrop = async (req, res) => {
  try {
    const crop = await Crop.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Crop added successfully.",
      crop
    });

  } catch (error) {
    console.error("Create Crop Error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to add crop."
    });
  }
};


// @desc    Update crop
// @route   PUT /api/crops/:id
// @access  Admin
export const updateCrop = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop ID."
      });
    }

    const crop = await Crop.findByIdAndUpdate(
      id,
      { $set: req.body },
      {
        new: true,
        runValidators: true
      }
    );

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "Crop not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Crop updated successfully.",
      crop
    });

  } catch (error) {
    console.error("Update Crop Error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update crop."
    });
  }
};


// @desc    Delete crop
// @route   DELETE /api/crops/:id
// @access  Admin
export const deleteCrop = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop ID."
      });
    }

    const crop = await Crop.findByIdAndDelete(id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "Crop not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Crop deleted successfully."
    });

  } catch (error) {
    console.error("Delete Crop Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete crop."
    });
  }
};
