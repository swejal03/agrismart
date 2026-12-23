
import Disease from "../models/Disease.js";

// GET all diseases
export const getAllDiseases = async (req, res) => {
  try {
    const diseases = await Disease.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: diseases.length,
      diseases
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch diseases",
      error: error.message
    });
  }
};

// GET disease by ID
export const getDiseaseById = async (req, res) => {
  try {
    const disease = await Disease.findById(req.params.id);

    if (!disease) {
      return res.status(404).json({
        success: false,
        message: "Disease not found"
      });
    }

    return res.status(200).json({
      success: true,
      disease
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch disease",
      error: error.message
    });
  }
};

// CREATE disease - Admin only
export const createDisease = async (req, res) => {
  try {
    const {
      name,
      affectedCrops,
      symptoms,
      causes,
      severity,
      prevention,
      treatment,
      description,
      image
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Disease name is required"
      });
    }

    if (!treatment?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Treatment information is required"
      });
    }

    const allowedSeverity = ["Low", "Moderate", "High"];

    if (severity && !allowedSeverity.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid disease severity"
      });
    }

    const existingDisease = await Disease.findOne({
      name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (existingDisease) {
      return res.status(409).json({
        success: false,
        message: "This disease already exists"
      });
    }

    const disease = await Disease.create({
      name: name.trim(),
      affectedCrops: Array.isArray(affectedCrops) ? affectedCrops : [],
      symptoms: Array.isArray(symptoms) ? symptoms : [],
      causes: Array.isArray(causes) ? causes : [],
      severity: severity || "Moderate",
      prevention: Array.isArray(prevention) ? prevention : [],
      treatment: treatment.trim(),
      description: description || "",
      image: image || ""
    });

    return res.status(201).json({
      success: true,
      message: "Disease information added successfully",
      disease
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add disease",
      error: error.message
    });
  }
};

// UPDATE disease - Admin only
export const updateDisease = async (req, res) => {
  try {
    const updates = { ...req.body };

    delete updates._id;
    delete updates.__v;
    delete updates.createdAt;
    delete updates.updatedAt;

    const allowedFields = [
      "name",
      "affectedCrops",
      "symptoms",
      "causes",
      "severity",
      "prevention",
      "treatment",
      "description",
      "image"
    ];

    Object.keys(updates).forEach((key) => {
      if (!allowedFields.includes(key)) {
        delete updates[key];
      }
    });

    if (updates.name !== undefined && !updates.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Disease name cannot be empty"
      });
    }

    if (
      updates.severity &&
      !["Low", "Moderate", "High"].includes(updates.severity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid disease severity"
      });
    }

    if (updates.treatment !== undefined && !updates.treatment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Treatment information cannot be empty"
      });
    }

    const disease = await Disease.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!disease) {
      return res.status(404).json({
        success: false,
        message: "Disease not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Disease updated successfully",
      disease
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update disease",
      error: error.message
    });
  }
};

// DELETE disease - Admin only
export const deleteDisease = async (req, res) => {
  try {
    const disease = await Disease.findByIdAndDelete(req.params.id);

    if (!disease) {
      return res.status(404).json({
        success: false,
        message: "Disease not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Disease deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete disease",
      error: error.message
    });
  }
};
