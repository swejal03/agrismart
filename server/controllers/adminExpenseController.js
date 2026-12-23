
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

const validTypes = ["Income", "Expense"];

const getAdminTransactions = async (req, res) => {
  try {
    const {
      type = "",
      search = "",
      category = "",
      startDate = "",
      endDate = ""
    } = req.query;

    const filter = {};

    if (type && validTypes.includes(type)) {
      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        const start = new Date(startDate);
        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }
        start.setHours(0, 0, 0, 0);
        filter.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);
        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    let transactions = await Transaction.find(filter)
      .populate("farmer", "name email")
      .sort({ date: -1, createdAt: -1 })
      .lean();

    if (search.trim()) {
      const term = search.trim().toLowerCase();

      transactions = transactions.filter((item) =>
        item.title?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term) ||
        item.farmer?.name?.toLowerCase().includes(term) ||
        item.farmer?.email?.toLowerCase().includes(term)
      );
    }

    const summary = transactions.reduce(
      (result, item) => {
        if (item.type === "Income") {
          result.totalIncome += item.amount;
          result.incomeCount += 1;
        } else {
          result.totalExpenses += item.amount;
          result.expenseCount += 1;
        }

        return result;
      },
      {
        totalIncome: 0,
        totalExpenses: 0,
        incomeCount: 0,
        expenseCount: 0
      }
    );

    summary.profit = summary.totalIncome - summary.totalExpenses;
    summary.totalTransactions = transactions.length;

    res.status(200).json({
      success: true,
      count: transactions.length,
      summary,
      transactions
    });
  } catch (error) {
    console.error("Admin transaction error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch financial transactions",
      error: error.message
    });
  }
};

const getAdminTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID"
      });
    }

    const transaction = await Transaction.findById(id)
      .populate("farmer", "name email");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    res.status(200).json({
      success: true,
      transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch transaction details",
      error: error.message
    });
  }
};

export {
  getAdminTransactions,
  getAdminTransactionById
};
