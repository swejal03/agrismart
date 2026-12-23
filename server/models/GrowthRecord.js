
import mongoose from "mongoose";

const growthRecordSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    cropPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CropPlan",
      required: true,
      index: true
    },

    observationDate: {
      type: Date,
      required: [true, "Observation date is required"]
    },

    growthStage: {
      type: String,
      enum: [
        "Germination",
        "Seedling",
        "Vegetative",
        "Flowering",
        "Fruiting",
        "Maturity",
        "Harvest-ready"
      ],
      required: [true, "Growth stage is required"]
    },

    plantHeight: {
      type: Number,
      min: [0.01, "Plant height must be greater than zero"],
      default: null
    },

    healthStatus: {
      type: String,
      enum: ["Healthy", "Needs Attention", "Diseased"],
      required: [true, "Plant health status is required"],
      default: "Healthy"
    },

    leafColor: {
      type: String,
      enum: [
        "Green",
        "Light Green",
        "Yellow",
        "Brown",
        "Other"
      ],
      default: "Green"
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: ""
    },

    recommendedAction: {
      type: String,
      trim: true,
      maxlength: [500, "Recommended action cannot exceed 500 characters"],
      default: ""
    }
  },
  {
    timestamps: true
  }
);

growthRecordSchema.index({
  farmer: 1,
  cropPlan: 1,
  observationDate: -1
});

const GrowthRecord = mongoose.model(
  "GrowthRecord",
  growthRecordSchema
);

export default GrowthRecord;
