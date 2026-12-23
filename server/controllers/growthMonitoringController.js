
import mongoose from "mongoose";
import GrowthRecord from "../models/GrowthRecord.js";
import CropPlan from "../models/CropPlan.js";

const validStages = [
  "Germination",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Fruiting",
  "Maturity",
  "Harvest-ready"
];

const validHealthStatuses = [
  "Healthy",
  "Needs Attention",
  "Diseased"
];

const validLeafColors = [
  "Green",
  "Light Green",
  "Yellow",
  "Brown",
  "Other"
];

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message
  });
};

const parseDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date;
};

const populateRecord = (id) => {
  return GrowthRecord.findById(id)
    .populate({
      path: "cropPlan",
      select: "cropName season status farm sowingDate expectedHarvestDate",
      populate: {
        path: "farm",
        select: "farmName district location"
      }
    })
    .sort({ observationDate: -1 });
};

// GET ALL GROWTH RECORDS FOR LOGGED-IN FARMER
export const getMyGrowthRecords = async (req, res) => {
  try {
    const records = await GrowthRecord.find({
      farmer: req.user._id
    })
      .populate({
        path: "cropPlan",
        select: "cropName season status farm sowingDate expectedHarvestDate",
        populate: {
          path: "farm",
          select: "farmName district location"
        }
      })
      .sort({ observationDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    console.error("Get growth records:", error);
    return sendError(res, 500, "Unable to fetch growth records.");
  }
};

// GET GROWTH RECORDS FOR ONE CROP PLAN
export const getGrowthRecordsByCrop = async (req, res) => {
  try {
    const { cropPlanId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(cropPlanId)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    const cropPlan = await CropPlan.findOne({
      _id: cropPlanId,
      farmer: req.user._id
    });

    if (!cropPlan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    const records = await GrowthRecord.find({
      cropPlan: cropPlanId,
      farmer: req.user._id
    })
      .sort({ observationDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    console.error("Get crop growth history:", error);
    return sendError(res, 500, "Unable to fetch crop growth history.");
  }
};

// CREATE GROWTH RECORD
export const createGrowthRecord = async (req, res) => {
  try {
    const {
      cropPlan,
      observationDate,
      growthStage,
      plantHeight,
      healthStatus,
      leafColor,
      notes,
      recommendedAction
    } = req.body;

    if (
      !cropPlan ||
      !observationDate ||
      !growthStage ||
      !healthStatus
    ) {
      return sendError(
        res,
        400,
        "Please complete all required fields."
      );
    }

    if (!mongoose.Types.ObjectId.isValid(cropPlan)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    const selectedPlan = await CropPlan.findOne({
      _id: cropPlan,
      farmer: req.user._id
    });

    if (!selectedPlan) {
      return sendError(
        res,
        404,
        "Selected crop plan was not found in your account."
      );
    }

    if (!validStages.includes(growthStage)) {
      return sendError(res, 400, "Invalid growth stage.");
    }

    if (!validHealthStatuses.includes(healthStatus)) {
      return sendError(res, 400, "Invalid plant health status.");
    }

    if (leafColor && !validLeafColors.includes(leafColor)) {
      return sendError(res, 400, "Invalid leaf color.");
    }

    const date = parseDate(observationDate);

    if (!date) {
      return sendError(res, 400, "Enter a valid observation date.");
    }

    if (date > new Date()) {
      return sendError(
        res,
        400,
        "Observation date cannot be in the future."
      );
    }

    let height = null;

    if (plantHeight !== "" && plantHeight !== null &&
        plantHeight !== undefined) {
      height = Number(plantHeight);

      if (!Number.isFinite(height) || height <= 0) {
        return sendError(
          res,
          400,
          "Plant height must be a positive number."
        );
      }
    }

    const record = await GrowthRecord.create({
      farmer: req.user._id,
      cropPlan: selectedPlan._id,
      observationDate: date,
      growthStage,
      plantHeight: height,
      healthStatus,
      leafColor: leafColor || "Green",
      notes: notes || "",
      recommendedAction: recommendedAction || ""
    });

    const populatedRecord = await populateRecord(record._id);

    return res.status(201).json({
      success: true,
      message: "Growth record added successfully.",
      record: populatedRecord
    });
  } catch (error) {
    console.error("Create growth record:", error);
    return sendError(
      res,
      500,
      error.message || "Unable to create growth record."
    );
  }
};

// UPDATE GROWTH RECORD
export const updateGrowthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid growth record ID.");
    }

    const record = await GrowthRecord.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!record) {
      return sendError(res, 404, "Growth record not found.");
    }

    const {
      observationDate,
      growthStage,
      plantHeight,
      healthStatus,
      leafColor,
      notes,
      recommendedAction
    } = req.body;

    if (observationDate !== undefined) {
      const date = parseDate(observationDate);

      if (!date) {
        return sendError(res, 400, "Invalid observation date.");
      }

      if (date > new Date()) {
        return sendError(
          res,
          400,
          "Observation date cannot be in the future."
        );
      }

      record.observationDate = date;
    }

    if (growthStage !== undefined) {
      if (!validStages.includes(growthStage)) {
        return sendError(res, 400, "Invalid growth stage.");
      }

      record.growthStage = growthStage;
    }

    if (healthStatus !== undefined) {
      if (!validHealthStatuses.includes(healthStatus)) {
        return sendError(res, 400, "Invalid health status.");
      }

      record.healthStatus = healthStatus;
    }

    if (leafColor !== undefined) {
      if (!validLeafColors.includes(leafColor)) {
        return sendError(res, 400, "Invalid leaf color.");
      }

      record.leafColor = leafColor;
    }

    if (plantHeight !== undefined) {
      if (plantHeight === "" || plantHeight === null) {
        record.plantHeight = null;
      } else {
        const height = Number(plantHeight);

        if (!Number.isFinite(height) || height <= 0) {
          return sendError(
            res,
            400,
            "Plant height must be a positive number."
          );
        }

        record.plantHeight = height;
      }
    }

    if (notes !== undefined) {
      record.notes = String(notes).trim();
    }

    if (recommendedAction !== undefined) {
      record.recommendedAction = String(recommendedAction).trim();
    }

    await record.save();

    const updatedRecord = await populateRecord(record._id);

    return res.status(200).json({
      success: true,
      message: "Growth record updated successfully.",
      record: updatedRecord
    });
  } catch (error) {
    console.error("Update growth record:", error);
    return sendError(
      res,
      500,
      error.message || "Unable to update growth record."
    );
  }
};

// DELETE GROWTH RECORD
export const deleteGrowthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid growth record ID.");
    }

    const record = await GrowthRecord.findOneAndDelete({
      _id: id,
      farmer: req.user._id
    });

    if (!record) {
      return sendError(res, 404, "Growth record not found.");
    }

    return res.status(200).json({
      success: true,
      message: "Growth record deleted successfully."
    });
  } catch (error) {
    console.error("Delete growth record:", error);
    return sendError(res, 500, "Unable to delete growth record.");
  }
};
