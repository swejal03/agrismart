
import mongoose from "mongoose";

const soilSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Soil name is required"],
      trim: true,
      unique: true,
      maxlength: 80,
    },

    type: {
      type: String,
      required: [true, "Soil type is required"],
      enum: [
        "Alluvial",
        "Black",
        "Red",
        "Laterite",
        "Arid",
        "Forest",
        "Mountain",
        "Peaty",
        "Saline",
        "Other",
      ],
    },

    phLevel: {
      type: Number,
      min: [0, "pH cannot be below 0"],
      max: [14, "pH cannot be above 14"],
      required: [true, "Soil pH level is required"],
    },

    texture: {
      type: String,
      required: [true, "Soil texture is required"],
      trim: true,
      maxlength: 100,
    },

    drainage: {
      type: String,
      required: [true, "Drainage is required"],
      enum: ["Poor", "Moderate", "Good"],
    },

    nutrients: {
      type: String,
      required: [true, "Nutrient information is required"],
      trim: true,
      maxlength: 500,
    },

    suitableCrops: {
      type: String,
      required: [true, "Suitable crops are required"],
      trim: true,
      maxlength: 500,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 1500,
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

const Soil = mongoose.model("Soil", soilSchema);

export default Soil;
