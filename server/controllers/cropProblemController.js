
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import CropProblem from "../models/CropProblem.js";

const getUserId = (req) => req.user?._id || req.user?.id;

const isAdmin = (req) => req.user?.role === "admin";

const allowedProblemTypes = [
  "Pest Attack",
  "Leaf Disease",
  "Root Disease",
  "Yellowing Leaves",
  "Poor Growth",
  "Water Problem",
  "Nutrient Deficiency",
  "Weed Problem",
  "Weather Damage",
  "Other"
];

const allowedSeverities = ["Low", "Medium", "High", "Critical"];

const allowedStatuses = [
  "Submitted",
  "Under Review",
  "Advice Provided",
  "Resolved"
];

const validText = (value, maxLength) =>
  typeof value === "string" && value.length <= maxLength;

const removeUploadedImage = (imagePath) => {
  if (!imagePath) return;

  const filename = path.basename(imagePath);
  const fullPath = path.join(
    process.cwd(),
    "uploads",
    "crop-problems",
    filename
  );

  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

// GET: Farmer's own reports
export const getMyCropProblems = async (req, res) => {
  try {
    const farmerId = getUserId(req);

    if (!farmerId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const reports = await CropProblem.find({ farmer: farmerId })
      .sort({ createdAt: -1 });

    const summary = {
      total: reports.length,
      submitted: reports.filter(
        (item) => item.status === "Submitted"
      ).length,
      underReview: reports.filter(
        (item) => item.status === "Under Review"
      ).length,
      adviceProvided: reports.filter(
        (item) => item.status === "Advice Provided"
      ).length,
      resolved: reports.filter(
        (item) => item.status === "Resolved"
      ).length
    };

    return res.status(200).json({
      success: true,
      reports,
      summary
    });
  } catch (error) {
    console.error("Get farmer crop problems:", error);

    return res.status(500).json({
      message: "Unable to fetch crop problem reports."
    });
  }
};

// GET: One farmer's report
export const getCropProblemById = async (req, res) => {
  try {
    const farmerId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    const report = await CropProblem.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!report) {
      return res.status(404).json({
        message: "Crop problem report not found."
      });
    }

    return res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    console.error("Get crop problem:", error);

    return res.status(500).json({
      message: "Unable to fetch report."
    });
  }
};

// POST: Farmer submits a report
export const createCropProblem = async (req, res) => {
  try {
    const farmerId = getUserId(req);

    if (!farmerId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const {
      cropName,
      problemType,
      severity,
      affectedArea,
      areaUnit,
      symptoms,
      description,
      location
    } = req.body;

    if (
      typeof cropName !== "string" ||
      cropName.trim().length < 2 ||
      cropName.trim().length > 80
    ) {
      return res.status(400).json({
        message: "Crop name must contain between 2 and 80 characters."
      });
    }

    if (!allowedProblemTypes.includes(problemType)) {
      return res.status(400).json({
        message: "Please select a valid problem type."
      });
    }

    if (!allowedSeverities.includes(severity)) {
      return res.status(400).json({
        message: "Please select a valid severity."
      });
    }

    const parsedArea = Number(affectedArea ?? 0);

    if (!Number.isFinite(parsedArea) || parsedArea < 0) {
      return res.status(400).json({
        message: "Affected area must be a valid non-negative number."
      });
    }

    if (
      areaUnit &&
      !["Acre", "Hectare", "Guntha"].includes(areaUnit)
    ) {
      return res.status(400).json({
        message: "Invalid affected area unit."
      });
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Description must contain between 10 and 2000 characters."
      });
    }

    if (symptoms !== undefined && !validText(symptoms, 1000)) {
      return res.status(400).json({
        message: "Symptoms cannot exceed 1000 characters."
      });
    }

    if (location !== undefined && !validText(location, 150)) {
      return res.status(400).json({
        message: "Location cannot exceed 150 characters."
      });
    }

    const report = await CropProblem.create({
      farmer: farmerId,
      cropName: cropName.trim(),
      problemType,
      severity,
      affectedArea: parsedArea,
      areaUnit: areaUnit || "Acre",
      symptoms: symptoms?.trim() || "",
      description: description.trim(),
      location: location?.trim() || "",
      image: req.file ? `/uploads/crop-problems/${req.file.filename}` : ""
    });

    return res.status(201).json({
      success: true,
      message: "Crop problem reported successfully.",
      report
    });
  } catch (error) {
    if (req.file) {
      removeUploadedImage(`/uploads/crop-problems/${req.file.filename}`);
    }

    console.error("Create crop problem:", error);

    return res.status(500).json({
      message: "Unable to submit crop problem report."
    });
  }
};

// PUT: Farmer edits a report that has not been reviewed
export const updateCropProblem = async (req, res) => {
  try {
    const farmerId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    const report = await CropProblem.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!report) {
      return res.status(404).json({
        message: "Crop problem report not found."
      });
    }

    if (report.status !== "Submitted") {
      return res.status(403).json({
        message: "You can only edit reports that are still submitted."
      });
    }

    const {
      cropName,
      problemType,
      severity,
      affectedArea,
      areaUnit,
      symptoms,
      description,
      location
    } = req.body;

    if (cropName !== undefined) {
      if (
        typeof cropName !== "string" ||
        cropName.trim().length < 2 ||
        cropName.trim().length > 80
      ) {
        return res.status(400).json({
          message: "Invalid crop name."
        });
      }

      report.cropName = cropName.trim();
    }

    if (problemType !== undefined) {
      if (!allowedProblemTypes.includes(problemType)) {
        return res.status(400).json({
          message: "Invalid problem type."
        });
      }

      report.problemType = problemType;
    }

    if (severity !== undefined) {
      if (!allowedSeverities.includes(severity)) {
        return res.status(400).json({
          message: "Invalid severity."
        });
      }

      report.severity = severity;
    }

    if (affectedArea !== undefined) {
      const parsedArea = Number(affectedArea);

      if (!Number.isFinite(parsedArea) || parsedArea < 0) {
        return res.status(400).json({
          message: "Invalid affected area."
        });
      }

      report.affectedArea = parsedArea;
    }

    if (areaUnit !== undefined) {
      if (!["Acre", "Hectare", "Guntha"].includes(areaUnit)) {
        return res.status(400).json({
          message: "Invalid area unit."
        });
      }

      report.areaUnit = areaUnit;
    }

    if (symptoms !== undefined) {
      if (!validText(symptoms, 1000)) {
        return res.status(400).json({
          message: "Symptoms cannot exceed 1000 characters."
        });
      }

      report.symptoms = symptoms.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length < 10 ||
        description.trim().length > 2000
      ) {
        return res.status(400).json({
          message: "Description must contain between 10 and 2000 characters."
        });
      }

      report.description = description.trim();
    }

    if (location !== undefined) {
      if (!validText(location, 150)) {
        return res.status(400).json({
          message: "Location cannot exceed 150 characters."
        });
      }

      report.location = location.trim();
    }

    if (req.file) {
      removeUploadedImage(report.image);
      report.image = `/uploads/crop-problems/${req.file.filename}`;
    }

    await report.save();

    return res.status(200).json({
      success: true,
      message: "Crop problem report updated successfully.",
      report
    });
  } catch (error) {
    if (req.file) {
      removeUploadedImage(`/uploads/crop-problems/${req.file.filename}`);
    }

    console.error("Update crop problem:", error);

    return res.status(500).json({
      message: "Unable to update crop problem report."
    });
  }
};

// DELETE: Farmer deletes a report that has not been reviewed
export const deleteCropProblem = async (req, res) => {
  try {
    const farmerId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    const report = await CropProblem.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!report) {
      return res.status(404).json({
        message: "Crop problem report not found."
      });
    }

    if (report.status !== "Submitted") {
      return res.status(403).json({
        message: "You cannot delete a report that has been reviewed."
      });
    }

    removeUploadedImage(report.image);
    await report.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Crop problem report deleted successfully."
    });
  } catch (error) {
    console.error("Delete crop problem:", error);

    return res.status(500).json({
      message: "Unable to delete crop problem report."
    });
  }
};

// ADMIN: View all farmer reports
export const getAllCropProblems = async (req, res) => {
  try {
    const reports = await CropProblem.find()
      .populate("farmer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reports
    });
  } catch (error) {
    console.error("Admin get crop problems:", error);

    return res.status(500).json({
      message: "Unable to fetch all crop problem reports."
    });
  }
};

// ADMIN: Update report status and provide advice
export const adminUpdateCropProblem = async (req, res) => {
  try {
    const adminId = getUserId(req);
    const { id } = req.params;
    const { status, adminResponse } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Please select a valid report status."
      });
    }

    if (
      adminResponse !== undefined &&
      !validText(adminResponse, 2000)
    ) {
      return res.status(400).json({
        message: "Admin response cannot exceed 2000 characters."
      });
    }

    const report = await CropProblem.findById(id);

    if (!report) {
      return res.status(404).json({
        message: "Crop problem report not found."
      });
    }

    report.status = status;
    report.adminResponse = adminResponse?.trim() || "";
    report.reviewedBy = adminId;
    report.reviewedAt = new Date();

    await report.save();

    return res.status(200).json({
      success: true,
      message: "Crop problem report updated successfully.",
      report
    });
  } catch (error) {
    console.error("Admin update crop problem:", error);

    return res.status(500).json({
      message: "Unable to update crop problem report."
    });
  }
};
