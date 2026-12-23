
import mongoose from "mongoose";

const farmSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    farmName: {
      type: String,
      required: [true, "Farm name is required"],
      trim: true,
      minlength: [2, "Farm name must contain at least 2 characters"],
      maxlength: [60, "Farm name cannot exceed 60 characters"]
    },

    location: {
      type: String,
      required: [true, "Farm location is required"],
      trim: true,
      maxlength: 100
    },

    village: {
      type: String,
      trim: true,
      maxlength: 60,
      default: ""
    },

    district: {
      type: String,
      required: [true, "District is required"],
      trim: true
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
      default: "Maharashtra"
    },

    landArea: {
      type: Number,
      required: [true, "Land area is required"],
      min: [0.1, "Land area must be greater than 0"],
      max: [100000, "Land area is too large"]
    },

    landUnit: {
      type: String,
      enum: ["Acre", "Hectare"],
      default: "Acre",
      required: true
    },

    soilType: {
      type: String,
      enum: [
        "Black",
        "Red",
        "Alluvial",
        "Loamy",
        "Sandy",
        "Clay",
        "Laterite",
        "Other"
      ],
      required: [true, "Soil type is required"]
    },

    irrigationType: {
      type: String,
      enum: [
        "Drip Irrigation",
        "Sprinkler Irrigation",
        "Canal Irrigation",
        "Rainfed",
        "Borewell",
        "Other"
      ],
      required: [true, "Irrigation type is required"]
    },

    waterSource: {
      type: String,
      enum: [
        "Borewell",
        "Well",
        "River",
        "Canal",
        "Rainwater",
        "Other"
      ],
      required: [true, "Water source is required"]
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Farm = mongoose.model("Farm", farmSchema);

export default Farm;
