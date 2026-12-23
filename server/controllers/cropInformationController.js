
import CropInformation from "../models/CropInformation.js";

// GET ALL CROP INFORMATION
export const getCropInformation = async (req, res) => {
  try {
    const crops = await CropInformation.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: crops.length,
      crops
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch crop information",
      error: error.message
    });
  }
};

// GET SINGLE CROP
export const getCropInformationById = async (req, res) => {
  try {
    const crop = await CropInformation.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "Crop information not found"
      });
    }

    res.status(200).json({
      success: true,
      crop
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch crop information",
      error: error.message
    });
  }
};

// CREATE CROP INFORMATION
export const createCropInformation = async (req, res) => {
  try {
    const {
      cropName,
      scientificName,
      category,
      season,
      duration,
      description,
      soilTypes,
      soilPH,
      temperature,
      rainfall,
      waterRequirement,
      irrigation,
      sowingMethod,
      fertilizer,
      harvesting,
      farmingTips,
      image
    } = req.body;

    if (
      !cropName?.trim() ||
      !category ||
      !season ||
      !duration ||
      !description?.trim() ||
      !waterRequirement
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields"
      });
    }

    const existingCrop = await CropInformation.findOne({
      cropName: { $regex: `^${cropName.trim()}$`, $options: "i" }
    });

    if (existingCrop) {
      return res.status(409).json({
        success: false,
        message: "This crop already exists"
      });
    }

    const crop = await CropInformation.create({
      cropName: cropName.trim(),
      scientificName,
      category,
      season,
      duration: Number(duration),
      description,
      soilTypes: Array.isArray(soilTypes) ? soilTypes : [],
      soilPH,
      temperature,
      rainfall,
      waterRequirement,
      irrigation,
      sowingMethod,
      fertilizer,
      harvesting,
      farmingTips: Array.isArray(farmingTips) ? farmingTips : [],
      image
    });

    res.status(201).json({
      success: true,
      message: "Crop information added successfully",
      crop
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add crop information"
    });
  }
};

// UPDATE CROP INFORMATION
export const updateCropInformation = async (req, res) => {
  try {
    const crop = await CropInformation.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "Crop information not found"
      });
    }

    const allowedFields = [
      "cropName",
      "scientificName",
      "category",
      "season",
      "duration",
      "description",
      "soilTypes",
      "soilPH",
      "temperature",
      "rainfall",
      "waterRequirement",
      "irrigation",
      "sowingMethod",
      "fertilizer",
      "harvesting",
      "farmingTips",
      "image",
      "isActive"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        crop[field] = req.body[field];
      }
    }

    await crop.save();

    res.status(200).json({
      success: true,
      message: "Crop information updated successfully",
      crop
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update crop information"
    });
  }
};

// DELETE CROP INFORMATION
export const deleteCropInformation = async (req, res) => {
  try {
    const crop = await CropInformation.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: "Crop information not found"
      });
    }

    await CropInformation.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Crop information deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete crop information",
      error: error.message
    });
  }
};
