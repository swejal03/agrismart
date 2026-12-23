
import mongoose from "mongoose";

const cropInformationSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      required: [true, "Crop name is required"],
      unique: true,
      trim: true
    },
    scientificName: {
      type: String,
      trim: true,
      default: ""
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Cereal", "Pulse", "Oilseed", "Commercial", "Vegetable", "Fruit", "Other"]
    },
    season: {
      type: String,
      required: [true, "Season is required"],
      enum: ["Kharif", "Rabi", "Zaid", "Year-round", "Multiple seasons"]
    },
    duration: {
      type: Number,
      required: [true, "Crop duration is required"],
      min: [1, "Duration must be at least one day"]
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true
    },
    soilTypes: {
      type: [String],
      required: true
    },
    soilPH: {
      type: String,
      default: ""
    },
    temperature: {
      type: String,
      default: ""
    },
    rainfall: {
      type: String,
      default: ""
    },
    waterRequirement: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High"]
    },
    irrigation: {
      type: String,
      default: ""
    },
    sowingMethod: {
      type: String,
      default: ""
    },
    fertilizer: {
      type: String,
      default: ""
    },
    harvesting: {
      type: String,
      default: ""
    },
    farmingTips: {
      type: [String],
      default: []
    },
    image: {
      type: String,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const CropInformation = mongoose.model(
  "CropInformation",
  cropInformationSchema
);

export default CropInformation;
