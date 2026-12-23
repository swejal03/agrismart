
import mongoose from "mongoose";

const cropProblemSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    cropName: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
      minlength: [2, "Crop name must contain at least 2 characters"],
      maxlength: [80, "Crop name cannot exceed 80 characters"]
    },

    problemType: {
      type: String,
      required: true,
      enum: [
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
      ]
    },

    severity: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium"
    },

    affectedArea: {
      type: Number,
      min: [0, "Affected area cannot be negative"],
      default: 0
    },

    areaUnit: {
      type: String,
      enum: ["Acre", "Hectare", "Guntha"],
      default: "Acre"
    },

    symptoms: {
      type: String,
      trim: true,
      maxlength: [1000, "Symptoms cannot exceed 1000 characters"],
      default: ""
    },

    description: {
      type: String,
      required: [true, "Problem description is required"],
      trim: true,
      minlength: [10, "Description must contain at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"]
    },

    image: {
      type: String,
      default: ""
    },

    location: {
      type: String,
      trim: true,
      maxlength: [150, "Location cannot exceed 150 characters"],
      default: ""
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Under Review",
        "Advice Provided",
        "Resolved"
      ],
      default: "Submitted",
      index: true
    },

    adminResponse: {
      type: String,
      trim: true,
      maxlength: [2000, "Admin response cannot exceed 2000 characters"],
      default: ""
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

cropProblemSchema.index({ farmer: 1, createdAt: -1 });
cropProblemSchema.index({ status: 1, severity: 1 });

const CropProblem = mongoose.model("CropProblem", cropProblemSchema);

export default CropProblem;
