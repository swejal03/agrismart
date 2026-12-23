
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

const validUnits = [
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
];

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidDate = (value) =>
  value === null || value === "" ||
  (value !== undefined && !Number.isNaN(new Date(value).getTime()));

const validateItem = (data) => {
  if (
    typeof data.itemName !== "string" ||
    data.itemName.trim().length < 2 ||
    data.itemName.trim().length > 100
  ) {
    return "Item name must contain between 2 and 100 characters";
  }

  if (!validCategories.includes(data.category)) {
    return "Please select a valid category";
  }

  if (!validUnits.includes(data.unit)) {
    return "Please select a valid unit";
  }

  const quantity = Number(data.quantity);
  const minimumStock = Number(data.minimumStock);
  const purchasePrice = Number(data.purchasePrice ?? 0);

  if (!Number.isFinite(quantity) || quantity < 0) {
    return "Quantity must be zero or greater";
  }

  if (!Number.isFinite(minimumStock) || minimumStock < 0) {
    return "Minimum stock must be zero or greater";
  }

  if (!Number.isFinite(purchasePrice) || purchasePrice < 0) {
    return "Purchase price must be zero or greater";
  }

  if (
    data.purchaseDate !== undefined &&
    !isValidDate(data.purchaseDate)
  ) {
    return "Invalid purchase date";
  }

  if (
    data.expiryDate !== undefined &&
    !isValidDate(data.expiryDate)
  ) {
    return "Invalid expiry date";
  }

  if (
    data.purchaseDate &&
    data.expiryDate &&
    new Date(data.expiryDate) < new Date(data.purchaseDate)
  ) {
    return "Expiry date cannot be before purchase date";
  }

  if (data.supplier && data.supplier.length > 100) {
    return "Supplier name cannot exceed 100 characters";
  }

  if (data.notes && data.notes.length > 500) {
    return "Notes cannot exceed 500 characters";
  }

  return null;
};

// GET all inventory items belonging to logged-in farmer
export const getMyInventory = async (req, res) => {
  try {
    const items = await Inventory.find({
      farmer: req.user._id
    }).sort({ createdAt: -1 });

    const totalItems = items.length;

    const lowStockItems = items.filter(
      (item) => item.quantity <= item.minimumStock
    );

    const totalStockValue = items.reduce(
      (total, item) => total + item.quantity * item.purchasePrice,
      0
    );

    const totalQuantity = items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    res.status(200).json({
      success: true,
      items,
      summary: {
        totalItems,
        lowStockCount: lowStockItems.length,
        totalQuantity,
        totalStockValue
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch inventory",
      error: error.message
    });
  }
};

// CREATE inventory item
export const createInventoryItem = async (req, res) => {
  try {
    const errorMessage = validateItem(req.body);

    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    const {
      itemName,
      category,
      quantity,
      unit,
      minimumStock,
      purchasePrice,
      purchaseDate,
      expiryDate,
      supplier,
      notes
    } = req.body;

    const item = await Inventory.create({
      farmer: req.user._id,
      itemName: itemName.trim(),
      category,
      quantity: Number(quantity),
      unit,
      minimumStock: Number(minimumStock),
      purchasePrice: Number(purchasePrice ?? 0),
      purchaseDate: purchaseDate || null,
      expiryDate: expiryDate || null,
      supplier: supplier?.trim() || "",
      notes: notes?.trim() || ""
    });

    res.status(201).json({
      success: true,
      message: "Inventory item added successfully",
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add inventory item",
      error: error.message
    });
  }
};

// UPDATE inventory item
export const updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID"
      });
    }

    const item = await Inventory.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found"
      });
    }

    const allowedFields = [
      "itemName",
      "category",
      "quantity",
      "unit",
      "minimumStock",
      "purchasePrice",
      "purchaseDate",
      "expiryDate",
      "supplier",
      "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const mergedData = {
      itemName: updates.itemName ?? item.itemName,
      category: updates.category ?? item.category,
      quantity: updates.quantity ?? item.quantity,
      unit: updates.unit ?? item.unit,
      minimumStock: updates.minimumStock ?? item.minimumStock,
      purchasePrice: updates.purchasePrice ?? item.purchasePrice,
      purchaseDate: updates.purchaseDate !== undefined
        ? updates.purchaseDate
        : item.purchaseDate,
      expiryDate: updates.expiryDate !== undefined
        ? updates.expiryDate
        : item.expiryDate,
      supplier: updates.supplier ?? item.supplier,
      notes: updates.notes ?? item.notes
    };

    const errorMessage = validateItem(mergedData);

    if (errorMessage) {
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    Object.assign(item, {
      ...updates,
      itemName: mergedData.itemName.trim(),
      quantity: Number(mergedData.quantity),
      minimumStock: Number(mergedData.minimumStock),
      purchasePrice: Number(mergedData.purchasePrice),
      purchaseDate: mergedData.purchaseDate || null,
      expiryDate: mergedData.expiryDate || null,
      supplier: mergedData.supplier?.trim() || "",
      notes: mergedData.notes?.trim() || ""
    });

    await item.save();

    res.status(200).json({
      success: true,
      message: "Inventory item updated successfully",
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update inventory item",
      error: error.message
    });
  }
};

// ADJUST stock: add new stock or record stock usage
export const adjustInventoryStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, quantity } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID"
      });
    }

    if (!["Add", "Use"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be Add or Use"
      });
    }

    const amount = Number(quantity);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Adjustment quantity must be greater than zero"
      });
    }

    const item = await Inventory.findOne({
      _id: id,
      farmer: req.user._id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found"
      });
    }

    if (action === "Use" && amount > item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${item.quantity} ${item.unit} available`
      });
    }

    item.quantity = action === "Add"
      ? item.quantity + amount
      : item.quantity - amount;

    await item.save();

    res.status(200).json({
      success: true,
      message: action === "Add"
        ? "Stock added successfully"
        : "Stock usage recorded successfully",
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to adjust stock",
      error: error.message
    });
  }
};

// DELETE inventory item
export const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID"
      });
    }

    const item = await Inventory.findOneAndDelete({
      _id: id,
      farmer: req.user._id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory item deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete inventory item",
      error: error.message
    });
  }
};
