
import mongoose from "mongoose";
import Activity from "./Activity.js";

const recommendationSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    duration: {
      type: Number,
      required: true
    },

    waterRequirement: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true
    },

    suitabilityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    reason: {
      type: String,
      default: ""
    },

    tips: {
      type: [String],
      default: []
    }
  },
  { _id: false }
);

const cropAdvisorySchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    soilType: {
      type: String,
      required: true,
      trim: true
    },

    season: {
      type: String,
      enum: ["Kharif", "Rabi", "Zaid"],
      required: true
    },

    waterAvailability: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true
    },

    landArea: {
      type: Number,
      required: true,
      min: 0.1,
      max: 10000
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    preferredCategory: {
      type: String,
      default: "Any"
    },

    recommendations: {
      type: [recommendationSchema],
      default: []
    }
  },
  { timestamps: true }
);

// Record newly generated crop recommendations
cropAdvisorySchema.post("save", async function (doc) {
  try {
    if (!doc.$locals.activityRecorded) {
      const farmer = await mongoose
        .model("User")
        .findById(doc.farmer)
        .select("name");

      await Activity.create({
        farmer: doc.farmer,
        farmerName: farmer?.name || "Farmer",
        action: "Crop Recommendations Generated",
        description: `Generated ${doc.recommendations.length} crop recommendation(s) for ${doc.location}.`,
        entityType: "Crop Advisory"
      });

      doc.$locals.activityRecorded = true;
    }
  } catch (error) {
    console.error("Recommendation activity error:", error);
  }
});

const CropAdvisory = mongoose.model(
  "CropAdvisory",
  cropAdvisorySchema
);

export default CropAdvisory;
