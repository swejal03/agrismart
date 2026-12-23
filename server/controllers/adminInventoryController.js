
import mongoose from "mongoose";
import Inventory from "../models/Inventory.js";

const validCategories = [
  "Seeds",
  "Fertilizer",
  "Pesticides",
  "Tools",
  "Equipment",
  "Irrigation",
  "Other"
];

// GET all farmers' inventory
export const getAllInventory = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      stockStatus = ""
    } = req.query;

    const filter = {};

    if (category && validCategories.includes(category)) {
      filter.category = category;
    }

    let items = await Inventory.find(filter)
      .populate("farmer", "name email")
      .sort({ createdAt: -1 })
      .lean();

    // Search across item and farmer details
    if (search.trim()) {
      const term = search.trim().toLowerCase();

      items = items.filter((item) =>
        item.itemName?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term) ||
        item.supplier?.toLowerCase().includes(term) ||
        item.farmer?.name?.toLowerCase().includes(term) ||
        item.farmer?.email?.toLowerCase().includes(term)
      );
    }

    // Derive stock condition from quantity and minimumStock
    items = items.map((item) => {
      const quantity = Number(item.quantity) || 0;
      const minimumStock = Number(item.minimumStock) || 0;

      let condition = "In Stock";

      if (quantity <= 0) {
        condition = "Out of Stock";
      } else if (quantity <= minimumStock) {
        condition = "Low Stock";
      }

      return {
        ...item,
        stockCondition: condition
      };
    });

    if (stockStatus) {
      items = items.filter(
        (item) => item.stockCondition === stockStatus
      );
    }

    const summary = items.reduce(
      (result, item) => {
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.purchasePrice) || 0;

        result.totalItems += 1;
        result.totalStockValue += quantity * price;

        if (item.stockCondition === "Low Stock") {
          result.lowStockCount += 1;
        }

        if (item.stockCondition === "Out of Stock") {
          result.outOfStockCount += 1;
        }

        if (item.stockCondition === "In Stock") {
          result.inStockCount += 1;
        }

        return result;
      },
      {
        totalItems: 0,
        totalStockValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        inStockCount: 0
      }
    );

    res.status(200).json({
      success: true,
      count: items.length,
      summary,
      items
    });
  } catch (error) {
    console.error("Admin inventory fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch inventory records",
      error: error.message
    });
  }
};

// GET one inventory item by ID
export const getAdminInventoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID"
      });
    }

    const item = await Inventory.findById(id)
      .populate("farmer", "name email");

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found"
      });
    }

    const quantity = Number(item.quantity) || 0;
    const minimumStock = Number(item.minimumStock) || 0;

    let stockCondition = "In Stock";

    if (quantity <= 0) {
      stockCondition = "Out of Stock";
    } else if (quantity <= minimumStock) {
      stockCondition = "Low Stock";
    }

    res.status(200).json({
      success: true,
      item: {
        ...item.toObject(),
        stockCondition
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch inventory details",
      error: error.message
    });
  }
};
