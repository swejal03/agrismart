
import mongoose from "mongoose";

const farmDiarySchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: [true, "Activity title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"]
    },

    cropName: {
      type: String,
      trim: true,
      maxlength: [80, "Crop name cannot exceed 80 characters"],
      default: ""
    },

    activityType: {
      type: String,
      required: true,
      enum: [
        "Soil Preparation",
        "Sowing",
        "Irrigation",
        "Fertilizer",
        "Pesticide",
        "Weeding",
        "Pruning",
        "Crop Monitoring",
        "Harvesting",
        "Equipment Maintenance",
        "Other"
      ]
    },

    activityDate: {
      type: Date,
      required: [true, "Activity date is required"]
    },

    weather: {
      type: String,
      enum: [
        "Sunny",
        "Cloudy",
        "Rainy",
        "Windy",
        "Humid",
        "Other"
      ],
      default: "Other"
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1500, "Description cannot exceed 1500 characters"],
      default: ""
    },

    expense: {
      type: Number,
      min: [0, "Expense cannot be negative"],
      default: 0
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: ""
    }
  },
  { timestamps: true }
);

farmDiarySchema.index({ farmer: 1, activityDate: -1 });
farmDiarySchema.index({ farmer: 1, activityType: 1 });

const FarmDiary = mongoose.model("FarmDiary", farmDiarySchema);

export default FarmDiary;
