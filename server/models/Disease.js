
import mongoose from "mongoose";

const diseaseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Disease name is required"],
      trim: true
    },

    affectedCrops: {
      type: [String],
      default: []
    },

    symptoms: {
      type: [String],
      default: []
    },

    causes: {
      type: [String],
      default: []
    },

    severity: {
      type: String,
      enum: ["Low", "Moderate", "High"],
      default: "Moderate"
    },

    prevention: {
      type: [String],
      default: []
    },

    treatment: {
      type: String,
      required: [true, "Treatment information is required"],
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    image: {
      type: String,
      default: "",
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Disease = mongoose.model("Disease", diseaseSchema);

export default Disease;
