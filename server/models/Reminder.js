
import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: [true, "Reminder title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"]
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: ""
    },

    category: {
      type: String,
      enum: [
        "Irrigation",
        "Fertilizer",
        "Pesticide",
        "Sowing",
        "Weeding",
        "Crop Monitoring",
        "Harvesting",
        "Equipment Maintenance",
        "Other"
      ],
      default: "Other"
    },

    dueDate: {
      type: Date,
      required: [true, "Due date is required"]
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

reminderSchema.index({ farmer: 1, dueDate: 1 });
reminderSchema.index({ farmer: 1, status: 1 });

const Reminder = mongoose.model("Reminder", reminderSchema);

export default Reminder;
