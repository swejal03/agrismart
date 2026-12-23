
import mongoose from "mongoose";
import CropProblem from "../models/CropProblem.js";

const validStatuses = [
  "Submitted",
  "Under Review",
  "Advice Provided",
  "Resolved"
];

const validSeverities = [
  "Low",
  "Medium",
  "High",
  "Critical"
];

// GET all crop problem reports
export const getAllAdminCropProblems = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      severity = "",
      problemType = ""
    } = req.query;

    const filter = {};

    if (validStatuses.includes(status)) {
      filter.status = status;
    }

    if (validSeverities.includes(severity)) {
      filter.severity = severity;
    }

    if (problemType) {
      filter.problemType = problemType;
    }

    let reports = await CropProblem.find(filter)
      .populate("farmer", "name email phone location")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    if (search.trim()) {
      const term = search.trim().toLowerCase();

      reports = reports.filter((report) => {
        const farmerName = report.farmer?.name || "";
        const farmerEmail = report.farmer?.email || "";

        return (
          report.cropName?.toLowerCase().includes(term) ||
          report.problemType?.toLowerCase().includes(term) ||
          report.description?.toLowerCase().includes(term) ||
          report.symptoms?.toLowerCase().includes(term) ||
          report.location?.toLowerCase().includes(term) ||
          farmerName.toLowerCase().includes(term) ||
          farmerEmail.toLowerCase().includes(term)
        );
      });
    }

    const summary = {
      total: reports.length,
      submitted: reports.filter(
        (report) => report.status === "Submitted"
      ).length,
      underReview: reports.filter(
        (report) => report.status === "Under Review"
      ).length,
      adviceProvided: reports.filter(
        (report) => report.status === "Advice Provided"
      ).length,
      resolved: reports.filter(
        (report) => report.status === "Resolved"
      ).length,
      critical: reports.filter(
        (report) => report.severity === "Critical"
      ).length
    };

    return res.status(200).json({
      success: true,
      count: reports.length,
      summary,
      reports
    });
  } catch (error) {
    console.error("Admin Crop Problem Fetch Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch crop problem reports.",
      error: error.message
    });
  }
};

// GET one crop problem report
export const getAdminCropProblemById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop problem report ID."
      });
    }

    const report = await CropProblem.findById(id)
      .populate("farmer", "name email phone location")
      .populate("reviewedBy", "name email")
      .lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Crop problem report not found."
      });
    }

    return res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    console.error("Admin Crop Problem Detail Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch crop problem details.",
      error: error.message
    });
  }
};

// ADMIN: update report status and response
export const updateAdminCropProblem = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminResponse } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop problem report ID."
      });
    }

    if (
      status !== undefined &&
      !validStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid report status."
      });
    }

    if (
      adminResponse !== undefined &&
      (
        typeof adminResponse !== "string" ||
        adminResponse.trim().length > 2000
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Admin response cannot exceed 2000 characters."
      });
    }

    const report = await CropProblem.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Crop problem report not found."
      });
    }

    if (status !== undefined) {
      report.status = status;
    }

    if (adminResponse !== undefined) {
      report.adminResponse = adminResponse.trim();
    }

    if (
      status !== undefined ||
      adminResponse !== undefined
    ) {
      report.reviewedBy = req.user._id;
      report.reviewedAt = new Date();
    }

    await report.save();

    const updatedReport = await CropProblem.findById(report._id)
      .populate("farmer", "name email phone location")
      .populate("reviewedBy", "name email")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Crop problem report updated successfully.",
      report: updatedReport
    });
  } catch (error) {
    console.error("Admin Crop Problem Update Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update crop problem report.",
      error: error.message
    });
  }
};
