
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    type: {
      type: String,
      enum: ["Income", "Expense"],
      required: [true, "Transaction type is required"]
    },

    title: {
      type: String,
      required: [true, "Title is required"],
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
        "Labour",
        "Irrigation",
        "Equipment",
        "Machinery",
        "Transportation",
        "Crop Sale",
        "Other"
      ]
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than zero"]
    },

    date: {
      type: Date,
      required: [true, "Transaction date is required"],
      default: Date.now
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque", "Other"],
      default: "Cash"
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  { timestamps: true }
);

transactionSchema.index({ farmer: 1, date: -1 });
transactionSchema.index({ farmer: 1, type: 1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
