
import mongoose from "mongoose";
import CropPlan from "../models/CropPlan.js";
import Farm from "../models/Farm.js";
import CropInformation from "../models/CropInformation.js";

const validSeasons = [
  "Kharif",
  "Rabi",
  "Zaid",
  "Year-round",
  "Multiple seasons"
];

const validStatuses = [
  "Planned",
  "Planted",
  "Growing",
  "Harvested",
  "Cancelled"
];

const validCategories = [
  "Sowing",
  "Irrigation",
  "Fertilizer",
  "Pesticide",
  "Weeding",
  "Monitoring",
  "Harvesting",
  "Other"
];

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message
  });
};

const parseDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getOwnedFarm = async (farmId, farmerId) => {
  if (!isValidId(farmId)) return null;

  return Farm.findOne({
    _id: farmId,
    farmer: farmerId
  });
};

const validateArea = (area, unit, farm) => {
  const numericArea = Number(area);

  if (!Number.isFinite(numericArea) || numericArea < 0.1) {
    return "Area must be at least 0.1.";
  }

  if (!["Acre", "Hectare"].includes(unit)) {
    return "Invalid land unit.";
  }

  const planAcres =
    unit === "Hectare"
      ? numericArea * 2.47105
      : numericArea;

  const farmAcres =
    farm.landUnit === "Hectare"
      ? farm.landArea * 2.47105
      : farm.landArea;

  if (planAcres > farmAcres + 0.000001) {
    return "Crop area cannot exceed your registered farm area.";
  }

  return null;
};

const validatePlanDates = (sowingDate, harvestDate) => {
  if (!sowingDate || !harvestDate) {
    return "Sowing date and expected harvest date are required.";
  }

  if (harvestDate < sowingDate) {
    return "Expected harvest date must be on or after sowing date.";
  }

  return null;
};

const populatePlan = (id) => {
  return CropPlan.findById(id).populate(
    "farm",
    "farmName location district landArea landUnit"
  );
};

// GET MY CROP PLANS
export const getMyCropPlans = async (req, res) => {
  try {
    const plans = await CropPlan.find({
      farmer: req.user._id
    })
      .populate("farm", "farmName location district landArea landUnit")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans
    });
  } catch (error) {
    console.error("Get crop plans:", error);
    return sendError(res, 500, "Unable to fetch crop plans.");
  }
};

// GET SINGLE CROP PLAN
export const getCropPlanById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    const plan = await CropPlan.findOne({
      _id: req.params.id,
      farmer: req.user._id
    }).populate(
      "farm",
      "farmName location district landArea landUnit"
    );

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    return res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    console.error("Get crop plan:", error);
    return sendError(res, 500, "Unable to fetch crop plan.");
  }
};

// CREATE CROP PLAN
export const createCropPlan = async (req, res) => {
  try {
    const {
      farm,
      cropInformation,
      cropName,
      season,
      area,
      landUnit,
      sowingDate,
      expectedHarvestDate,
      status,
      notes
    } = req.body;

    if (
      !farm ||
      !cropName ||
      !season ||
      area === undefined ||
      !landUnit ||
      !sowingDate ||
      !expectedHarvestDate
    ) {
      return sendError(res, 400, "Please complete all required fields.");
    }

    if (String(cropName).trim().length < 2) {
      return sendError(res, 400, "Crop name must contain at least 2 characters.");
    }

    if (!validSeasons.includes(season)) {
      return sendError(res, 400, "Invalid crop season.");
    }

    if (status && !validStatuses.includes(status)) {
      return sendError(res, 400, "Invalid crop plan status.");
    }

    const farmRecord = await getOwnedFarm(farm, req.user._id);

    if (!farmRecord) {
      return sendError(res, 404, "Farm not found in your account.");
    }

    const areaError = validateArea(area, landUnit, farmRecord);

    if (areaError) {
      return sendError(res, 400, areaError);
    }

    const sowing = parseDate(sowingDate);
    const harvest = parseDate(expectedHarvestDate);

    if (!sowing || !harvest) {
      return sendError(res, 400, "Enter valid crop dates.");
    }

    const dateError = validatePlanDates(sowing, harvest);

    if (dateError) {
      return sendError(res, 400, dateError);
    }

    let cropInfoId = null;

    if (cropInformation) {
      if (!isValidId(cropInformation)) {
        return sendError(res, 400, "Invalid crop information ID.");
      }

      const cropRecord = await CropInformation.findOne({
        _id: cropInformation,
        isActive: true
      });

      if (!cropRecord) {
        return sendError(res, 404, "Selected crop information not found.");
      }

      cropInfoId = cropRecord._id;
    }

    const plan = await CropPlan.create({
      farmer: req.user._id,
      farm: farmRecord._id,
      cropInformation: cropInfoId,
      cropName: String(cropName).trim(),
      season,
      area: Number(area),
      landUnit,
      sowingDate: sowing,
      expectedHarvestDate: harvest,
      status: status || "Planned",
      notes: notes || "",
      tasks: []
    });

    const populatedPlan = await populatePlan(plan._id);

    return res.status(201).json({
      success: true,
      message: "Crop plan created successfully.",
      plan: populatedPlan
    });
  } catch (error) {
    console.error("Create crop plan:", error);
    return sendError(res, 500, error.message || "Unable to create crop plan.");
  }
};

// UPDATE CROP PLAN
export const updateCropPlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    const plan = await CropPlan.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    const {
      farm,
      cropInformation,
      cropName,
      season,
      area,
      landUnit,
      sowingDate,
      expectedHarvestDate,
      status,
      notes
    } = req.body;

    if (cropName !== undefined) {
      const name = String(cropName).trim();

      if (name.length < 2 || name.length > 80) {
        return sendError(res, 400, "Crop name must contain 2 to 80 characters.");
      }

      plan.cropName = name;
    }

    if (season !== undefined) {
      if (!validSeasons.includes(season)) {
        return sendError(res, 400, "Invalid crop season.");
      }

      plan.season = season;
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return sendError(res, 400, "Invalid crop plan status.");
      }

      plan.status = status;
    }

    if (notes !== undefined) {
      plan.notes = String(notes).trim();
    }

    if (farm !== undefined) {
      const farmRecord = await getOwnedFarm(farm, req.user._id);

      if (!farmRecord) {
        return sendError(res, 404, "Farm not found in your account.");
      }

      plan.farm = farmRecord._id;
    }

    if (cropInformation !== undefined) {
      if (!cropInformation) {
        plan.cropInformation = null;
      } else {
        if (!isValidId(cropInformation)) {
          return sendError(res, 400, "Invalid crop information ID.");
        }

        const cropRecord = await CropInformation.findOne({
          _id: cropInformation,
          isActive: true
        });

        if (!cropRecord) {
          return sendError(res, 404, "Selected crop information not found.");
        }

        plan.cropInformation = cropRecord._id;
      }
    }

    if (area !== undefined) {
      plan.area = Number(area);
    }

    if (landUnit !== undefined) {
      plan.landUnit = landUnit;
    }

    const farmRecord = await getOwnedFarm(plan.farm, req.user._id);

    if (!farmRecord) {
      return sendError(res, 404, "Registered farm not found.");
    }

    const areaError = validateArea(
      plan.area,
      plan.landUnit,
      farmRecord
    );

    if (areaError) {
      return sendError(res, 400, areaError);
    }

    if (sowingDate !== undefined) {
      const date = parseDate(sowingDate);

      if (!date) {
        return sendError(res, 400, "Invalid sowing date.");
      }

      plan.sowingDate = date;
    }

    if (expectedHarvestDate !== undefined) {
      const date = parseDate(expectedHarvestDate);

      if (!date) {
        return sendError(res, 400, "Invalid expected harvest date.");
      }

      plan.expectedHarvestDate = date;
    }

    const dateError = validatePlanDates(
      plan.sowingDate,
      plan.expectedHarvestDate
    );

    if (dateError) {
      return sendError(res, 400, dateError);
    }

    await plan.save();

    const updatedPlan = await populatePlan(plan._id);

    return res.status(200).json({
      success: true,
      message: "Crop plan updated successfully.",
      plan: updatedPlan
    });
  } catch (error) {
    console.error("Update crop plan:", error);
    return sendError(res, 500, error.message || "Unable to update crop plan.");
  }
};

// DELETE CROP PLAN
export const deleteCropPlan = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    const plan = await CropPlan.findOneAndDelete({
      _id: req.params.id,
      farmer: req.user._id
    });

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    return res.status(200).json({
      success: true,
      message: "Crop plan deleted successfully."
    });
  } catch (error) {
    console.error("Delete crop plan:", error);
    return sendError(res, 500, "Unable to delete crop plan.");
  }
};

// ADD TASK
export const addCropTask = async (req, res) => {
  try {
    const { title, description, category, dueDate } = req.body;

    if (!isValidId(req.params.id)) {
      return sendError(res, 400, "Invalid crop plan ID.");
    }

    if (!title || String(title).trim().length < 2 || !dueDate) {
      return sendError(res, 400, "Task title and due date are required.");
    }

    if (category && !validCategories.includes(category)) {
      return sendError(res, 400, "Invalid task category.");
    }

    const parsedDate = parseDate(dueDate);

    if (!parsedDate) {
      return sendError(res, 400, "Invalid task due date.");
    }

    const plan = await CropPlan.findOne({
      _id: req.params.id,
      farmer: req.user._id
    });

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    plan.tasks.push({
      title: String(title).trim(),
      description: description || "",
      category: category || "Other",
      dueDate: parsedDate,
      status: "Pending"
    });

    await plan.save();

    const updatedPlan = await populatePlan(plan._id);

    return res.status(201).json({
      success: true,
      message: "Task added successfully.",
      plan: updatedPlan
    });
  } catch (error) {
    console.error("Add crop task:", error);
    return sendError(res, 500, error.message || "Unable to add task.");
  }
};

// UPDATE TASK STATUS
export const updateCropTask = async (req, res) => {
  try {
    const { id, taskId } = req.params;
    const { status } = req.body;

    if (!isValidId(id) || !isValidId(taskId)) {
      return sendError(res, 400, "Invalid plan or task ID.");
    }

    if (!["Pending", "Completed"].includes(status)) {
      return sendError(res, 400, "Invalid task status.");
    }

    const plan = await CropPlan.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    const task = plan.tasks.id(taskId);

    if (!task) {
      return sendError(res, 404, "Task not found.");
    }

    task.status = status;
    task.completedAt = status === "Completed" ? new Date() : null;

    await plan.save();

    const updatedPlan = await populatePlan(plan._id);

    return res.status(200).json({
      success: true,
      message: "Task status updated.",
      plan: updatedPlan
    });
  } catch (error) {
    console.error("Update crop task:", error);
    return sendError(res, 500, "Unable to update task.");
  }
};

// DELETE TASK
export const deleteCropTask = async (req, res) => {
  try {
    const { id, taskId } = req.params;

    if (!isValidId(id) || !isValidId(taskId)) {
      return sendError(res, 400, "Invalid plan or task ID.");
    }

    const plan = await CropPlan.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!plan) {
      return sendError(res, 404, "Crop plan not found.");
    }

    const task = plan.tasks.id(taskId);

    if (!task) {
      return sendError(res, 404, "Task not found.");
    }

    task.deleteOne();
    await plan.save();

    const updatedPlan = await populatePlan(plan._id);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
      plan: updatedPlan
    });
  } catch (error) {
    console.error("Delete crop task:", error);
    return sendError(res, 500, "Unable to delete task.");
  }
};
