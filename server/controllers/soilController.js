
import mongoose from "mongoose";
import Soil from "../models/Soil.js";

// GET: Fetch all soils
export const getAllSoils = async (req, res) => {
  try {
    const soils = await Soil.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: soils.length,
      soils,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch soil records.",
    });
  }
};

// GET: Fetch one soil by ID
export const getSoilById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid soil ID.",
      });
    }

    const soil = await Soil.findById(req.params.id);

    if (!soil) {
      return res.status(404).json({
        success: false,
        message: "Soil record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      soil,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch soil details.",
    });
  }
};

// POST: Create a new soil
export const createSoil = async (req, res) => {
  try {
    const {
      name,
      type,
      phLevel,
      texture,
      drainage,
      nutrients,
      suitableCrops,
      description,
      image,
    } = req.body;

    if (
      !name?.trim() ||
      !type ||
      phLevel === undefined ||
      phLevel === "" ||
      !texture?.trim() ||
      !drainage ||
      !nutrients?.trim() ||
      !suitableCrops?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required soil information.",
      });
    }

    const existingSoil = await Soil.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingSoil) {
      return res.status(409).json({
        success: false,
        message: "A soil record with this name already exists.",
      });
    }

    const soil = await Soil.create({
      name: name.trim(),
      type,
      phLevel: Number(phLevel),
      texture: texture.trim(),
      drainage,
      nutrients: nutrients.trim(),
      suitableCrops: suitableCrops.trim(),
      description: description.trim(),
      image: image?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Soil added successfully.",
      soil,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This soil name already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to add soil.",
    });
  }
};

// PUT: Update a soil
export const updateSoil = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid soil ID.",
      });
    }

    const {
      name,
      type,
      phLevel,
      texture,
      drainage,
      nutrients,
      suitableCrops,
      description,
      image,
    } = req.body;

    if (
      !name?.trim() ||
      !type ||
      phLevel === undefined ||
      phLevel === "" ||
      !texture?.trim() ||
      !drainage ||
      !nutrients?.trim() ||
      !suitableCrops?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required soil information.",
      });
    }

    const duplicateSoil = await Soil.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
      _id: { $ne: req.params.id },
    });

    if (duplicateSoil) {
      return res.status(409).json({
        success: false,
        message: "Another soil record with this name already exists.",
      });
    }

    const soil = await Soil.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        type,
        phLevel: Number(phLevel),
        texture: texture.trim(),
        drainage,
        nutrients: nutrients.trim(),
        suitableCrops: suitableCrops.trim(),
        description: description.trim(),
        image: image?.trim() || "",
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!soil) {
      return res.status(404).json({
        success: false,
        message: "Soil record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Soil updated successfully.",
      soil,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update soil.",
    });
  }
};

// DELETE: Delete a soil
export const deleteSoil = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid soil ID.",
      });
    }

    const soil = await Soil.findByIdAndDelete(req.params.id);

    if (!soil) {
      return res.status(404).json({
        success: false,
        message: "Soil record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Soil deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete soil.",
    });
  }
};
