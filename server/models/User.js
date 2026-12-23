
import mongoose from "mongoose";
import Activity from "./Activity.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false
    },

    phone: {
      type: String,
      trim: true,
      default: ""
    },

    role: {
      type: String,
      enum: ["admin", "farmer"],
      default: "farmer"
    },

    isActive: {
      type: Boolean,
      default: true
    },

    location: {
      type: String,
      default: ""
    },

    farmSize: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Record new farmer registrations
userSchema.post("save", async function (doc) {
  try {
    if (doc.isNew && doc.role === "farmer") {
      await Activity.create({
        farmer: doc._id,
        farmerName: doc.name,
        action: "New Farmer Registration",
        description: `${doc.name} registered as a new farmer.`,
        entityType: "Registration"
      });
    }
  } catch (error) {
    console.error("Farmer registration activity error:", error);
  }
});

const User = mongoose.model("User", userSchema);

export default User;
