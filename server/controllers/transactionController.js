
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

const validTypes = ["Income", "Expense"];

const validCategories = [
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
];

const validPaymentMethods = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
  "Other"
];

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET all transactions belonging to logged-in farmer
export const getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      farmer: req.user._id
    }).sort({ date: -1, createdAt: -1 });

    const income = transactions
      .filter((item) => item.type === "Income")
      .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
      .filter((item) => item.type === "Expense")
      .reduce((total, item) => total + item.amount, 0);

    res.status(200).json({
      success: true,
      transactions,
      summary: {
        totalIncome: income,
        totalExpenses: expenses,
        profit: income - expenses,
        totalTransactions: transactions.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch transactions",
      error: error.message
    });
  }
};

// CREATE transaction
export const createTransaction = async (req, res) => {
  try {
    const {
      type,
      title,
      category,
      amount,
      date,
      paymentMethod,
      description
    } = req.body;

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid transaction type"
      });
    }

    if (!title || title.trim().length < 2 || title.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title must contain between 2 and 100 characters"
      });
    }

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid category"
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a number greater than zero"
      });
    }

    const transactionDate = new Date(date);

    if (!date || Number.isNaN(transactionDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid transaction date"
      });
    }

    if (paymentMethod && !validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method"
      });
    }

    if (description && description.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 500 characters"
      });
    }

    const transaction = await Transaction.create({
      farmer: req.user._id,
      type,
      title: title.trim(),
      category,
      amount: numericAmount,
      date: transactionDate,
      paymentMethod: paymentMethod || "Cash",
      description: description || ""
    });

    res.status(201).json({
      success: true,
      message: "Transaction added successfully",
      transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add transaction",
      error: error.message
    });
  }
};

// UPDATE transaction
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID"
      });
    }

    const transaction = await Transaction.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    const {
      type,
      title,
      category,
      amount,
      date,
      paymentMethod,
      description
    } = req.body;

    if (type !== undefined) {
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction type"
        });
      }
      transaction.type = type;
    }

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 2 ||
        title.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must contain between 2 and 100 characters"
        });
      }
      transaction.title = title.trim();
    }

    if (category !== undefined) {
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category"
        });
      }
      transaction.category = category;
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);

      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be greater than zero"
        });
      }

      transaction.amount = numericAmount;
    }

    if (date !== undefined) {
      const transactionDate = new Date(date);

      if (!date || Number.isNaN(transactionDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction date"
        });
      }

      transaction.date = transactionDate;
    }

    if (paymentMethod !== undefined) {
      if (!validPaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method"
        });
      }

      transaction.paymentMethod = paymentMethod;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 500 characters"
        });
      }

      transaction.description = description;
    }

    await transaction.save();

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update transaction",
      error: error.message
    });
  }
};

// DELETE transaction
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID"
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      farmer: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete transaction",
      error: error.message
    });
  }
};
