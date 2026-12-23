
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    farmerName: {
      type: String,
      default: "Farmer"
    },

    action: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    entityType: {
      type: String,
      default: "General"
    }
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
