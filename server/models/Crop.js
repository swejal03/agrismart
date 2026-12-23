
import mongoose from "mongoose";

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
      unique: true
    },

    category: {
      type: String,
      required: [true, "Crop category is required"],
      trim: true
    },

    season: {
      type: String,
      required: [true, "Crop season is required"],
      trim: true
    },

    duration: {
      type: Number,
      required: [true, "Crop duration is required"],
      min: 1
    },

    soilType: {
      type: String,
      required: [true, "Soil type is required"],
      trim: true
    },

    waterRequirement: {
      type: String,
      default: "Medium"
    },

    description: {
      type: String,
      default: ""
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
  {
    timestamps: true
  }
);

const Crop = mongoose.model("Crop", cropSchema);

export default Crop;
