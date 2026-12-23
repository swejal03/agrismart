
import mongoose from "mongoose";
import Reminder from "../models/Reminder.js";
import User from "../models/User.js";

const categories = [
  "Irrigation",
  "Fertilizer",
  "Pesticide",
  "Sowing",
  "Weeding",
  "Crop Monitoring",
  "Harvesting",
  "Equipment Maintenance",
  "Other"
];

const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "Completed"];

const validDate = (value) =>
  value && !Number.isNaN(new Date(value).getTime());

const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// GET: Farmer list for the admin's reminder form
export const getFarmersForReminders = async (req, res) => {
  try {
    const farmers = await User.find({ role: "farmer" })
      .select("name email")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      farmers
    });
  } catch (error) {
    console.error("Get farmers for reminders error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch farmers."
    });
  }
};

// GET: All reminders with search and filters
export const getAllReminders = async (req, res) => {
  try {
    const { search, category, priority, status, farmerId } = req.query;

    const filter = {};

    if (category && categories.includes(category)) {
      filter.category = category;
    }

    if (priority && priorities.includes(priority)) {
      filter.priority = priority;
    }

    if (status && statuses.includes(status)) {
      filter.status = status;
    }

    if (farmerId) {
      if (!mongoose.Types.ObjectId.isValid(farmerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid farmer ID."
        });
      }
      filter.farmer = farmerId;
    }

    let reminders = await Reminder.find(filter)
      .populate("farmer", "name email")
      .sort({ dueDate: 1, createdAt: -1 });

    if (search?.trim()) {
      const term = search.trim().toLowerCase();

      reminders = reminders.filter((item) =>
        item.title?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term) ||
        item.farmer?.name?.toLowerCase().includes(term) ||
        item.farmer?.email?.toLowerCase().includes(term)
      );
    }

    const today = getToday();
    const pending = reminders.filter((item) => item.status === "Pending");
    const completed = reminders.filter((item) => item.status === "Completed");
    const overdue = pending.filter((item) => new Date(item.dueDate) < today);
    const upcoming = pending.filter((item) => new Date(item.dueDate) >= today);

    return res.status(200).json({
      success: true,
      count: reminders.length,
      summary: {
        total: reminders.length,
        pending: pending.length,
        completed: completed.length,
        overdue: overdue.length,
        upcoming: upcoming.length
      },
      reminders
    });
  } catch (error) {
    console.error("Get all reminders error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch reminders."
    });
  }
};

// POST: Admin creates a reminder for one farmer
export const createAdminReminder = async (req, res) => {
  try {
    const {
      farmer,
      title,
      description,
      category,
      dueDate,
      priority
    } = req.body;

    if (!farmer || !mongoose.Types.ObjectId.isValid(farmer)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid farmer."
      });
    }

    const selectedFarmer = await User.findOne({
      _id: farmer,
      role: "farmer"
    });

    if (!selectedFarmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found."
      });
    }

    if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title must contain 3 to 100 characters."
      });
    }

    if (!validDate(dueDate)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid due date."
      });
    }

    if (category && !categories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder category."
      });
    }

    if (priority && !priorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder priority."
      });
    }

    if (description !== undefined &&
        (typeof description !== "string" || description.length > 500)) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 500 characters."
      });
    }

    const reminder = await Reminder.create({
      farmer,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Other",
      dueDate: new Date(dueDate),
      priority: priority || "Medium"
    });

    await reminder.populate("farmer", "name email");

    return res.status(201).json({
      success: true,
      message: "Reminder assigned to farmer successfully.",
      reminder
    });
  } catch (error) {
    console.error("Create admin reminder error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create reminder."
    });
  }
};

// PUT: Admin edits a reminder
export const updateAdminReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID."
      });
    }

    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found."
      });
    }

    const {
      farmer,
      title,
      description,
      category,
      dueDate,
      priority,
      status
    } = req.body;

    if (farmer !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(farmer)) {
        return res.status(400).json({
          success: false,
          message: "Invalid farmer ID."
        });
      }

      const selectedFarmer = await User.findOne({
        _id: farmer,
        role: "farmer"
      });

      if (!selectedFarmer) {
        return res.status(404).json({
          success: false,
          message: "Farmer not found."
        });
      }

      reminder.farmer = farmer;
    }

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
        return res.status(400).json({
          success: false,
          message: "Title must contain 3 to 100 characters."
        });
      }
      reminder.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 500 characters."
        });
      }
      reminder.description = description.trim();
    }

    if (category !== undefined) {
      if (!categories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder category."
        });
      }
      reminder.category = category;
    }

    if (dueDate !== undefined) {
      if (!validDate(dueDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date."
        });
      }
      reminder.dueDate = new Date(dueDate);
    }

    if (priority !== undefined) {
      if (!priorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority."
        });
      }
      reminder.priority = priority;
    }

    if (status !== undefined) {
      if (!statuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder status."
        });
      }

      reminder.status = status;
      reminder.completedAt = status === "Completed" ? new Date() : null;
    }

    await reminder.save();
    await reminder.populate("farmer", "name email");

    return res.status(200).json({
      success: true,
      message: "Reminder updated successfully.",
      reminder
    });
  } catch (error) {
    console.error("Update admin reminder error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update reminder."
    });
  }
};

// DELETE: Admin deletes a reminder
export const deleteAdminReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID."
      });
    }

    const reminder = await Reminder.findByIdAndDelete(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder deleted successfully."
    });
  } catch (error) {
    console.error("Delete admin reminder error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete reminder."
    });
  }
};
