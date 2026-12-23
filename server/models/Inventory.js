
import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Seeds",
        "Fertilizer",
        "Pesticides",
        "Tools",
        "Equipment",
        "Irrigation",
        "Other"
      ]
    },

    quantity: {
      type: Number,
      required: true,
      min: [0, "Quantity cannot be negative"],
      default: 0
    },

    unit: {
      type: String,
      required: true,
      enum: [
        "Kg",
        "Gram",
        "Litre",
        "Millilitre",
        "Packet",
        "Bag",
        "Piece",
        "Bottle",
        "Box",
        "Other"
      ],
      default: "Kg"
    },

    minimumStock: {
      type: Number,
      required: true,
      min: [0, "Minimum stock cannot be negative"],
      default: 0
    },

    purchasePrice: {
      type: Number,
      min: [0, "Purchase price cannot be negative"],
      default: 0
    },

    purchaseDate: {
      type: Date,
      default: null
    },

    expiryDate: {
      type: Date,
      default: null
    },

    supplier: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ""
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  { timestamps: true }
);

inventorySchema.index({ farmer: 1, category: 1 });
inventorySchema.index({ farmer: 1, itemName: 1 });

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;
