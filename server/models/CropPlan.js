
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    category: {
      type: String,
      enum: [
        "Sowing",
        "Irrigation",
        "Fertilizer",
        "Pesticide",
        "Weeding",
        "Monitoring",
        "Harvesting",
        "Other"
      ],
      default: "Other"
    },
    dueDate: {
      type: Date,
      required: [true, "Task due date is required"]
    },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const cropPlanSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true
    },
    cropInformation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CropInformation",
      default: null
    },
    cropName: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    season: {
      type: String,
      enum: ["Kharif", "Rabi", "Zaid", "Year-round", "Multiple seasons"],
      required: true
    },
    area: {
      type: Number,
      required: true,
      min: [0.1, "Area must be at least 0.1"]
    },
    landUnit: {
      type: String,
      enum: ["Acre", "Hectare"],
      default: "Acre"
    },
    sowingDate: {
      type: Date,
      required: [true, "Sowing date is required"]
    },
    expectedHarvestDate: {
      type: Date,
      required: [true, "Expected harvest date is required"]
    },
    status: {
      type: String,
      enum: ["Planned", "Planted", "Growing", "Harvested", "Cancelled"],
      default: "Planned"
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },
    tasks: [taskSchema]
  },
  { timestamps: true }
);

cropPlanSchema.index({ farmer: 1, sowingDate: 1 });
cropPlanSchema.index({ farm: 1, status: 1 });

const CropPlan = mongoose.model("CropPlan", cropPlanSchema);

export default CropPlan;
