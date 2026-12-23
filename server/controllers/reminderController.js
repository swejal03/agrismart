
import mongoose from "mongoose";
import Reminder from "../models/Reminder.js";

const getFarmerId = (req) => req.user?._id || req.user?.id;

const allowedCategories = [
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

const allowedPriorities = ["Low", "Medium", "High"];
const allowedStatuses = ["Pending", "Completed"];

const validDate = (value) => {
  if (!value) return false;
  return !Number.isNaN(new Date(value).getTime());
};

// GET: All reminders belonging to the logged-in farmer
export const getMyReminders = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);

    if (!farmerId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const reminders = await Reminder.find({ farmer: farmerId })
      .sort({ dueDate: 1, createdAt: -1 });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const pending = reminders.filter((item) => item.status === "Pending");

    const overdueCount = pending.filter(
      (item) => new Date(item.dueDate) < today
    ).length;

    const upcomingCount = pending.filter(
      (item) => new Date(item.dueDate) >= today
    ).length;

    const completedCount = reminders.filter(
      (item) => item.status === "Completed"
    ).length;

    return res.status(200).json({
      success: true,
      reminders,
      summary: {
        total: reminders.length,
        pending: pending.length,
        overdue: overdueCount,
        upcoming: upcomingCount,
        completed: completedCount
      }
    });
  } catch (error) {
    console.error("Get reminders error:", error);
    return res.status(500).json({
      message: "Unable to fetch reminders."
    });
  }
};

// POST: Create a reminder
export const createReminder = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const {
      title,
      description,
      category,
      dueDate,
      priority
    } = req.body;

    if (!farmerId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    if (!title || typeof title !== "string" || title.trim().length < 3) {
      return res.status(400).json({
        message: "Title must contain at least 3 characters."
      });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({
        message: "Title cannot exceed 100 characters."
      });
    }

    if (!validDate(dueDate)) {
      return res.status(400).json({
        message: "Please provide a valid due date."
      });
    }

    if (category && !allowedCategories.includes(category)) {
      return res.status(400).json({ message: "Invalid reminder category." });
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority." });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 500)
    ) {
      return res.status(400).json({
        message: "Description must be text and cannot exceed 500 characters."
      });
    }

    const reminder = await Reminder.create({
      farmer: farmerId,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Other",
      dueDate: new Date(dueDate),
      priority: priority || "Medium"
    });

    return res.status(201).json({
      success: true,
      message: "Reminder created successfully.",
      reminder
    });
  } catch (error) {
    console.error("Create reminder error:", error);
    return res.status(500).json({
      message: "Unable to create reminder."
    });
  }
};

// PUT: Update a reminder
export const updateReminder = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID." });
    }

    const reminder = await Reminder.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found." });
    }

    const {
      title,
      description,
      category,
      dueDate,
      priority,
      status
    } = req.body;

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 100
      ) {
        return res.status(400).json({
          message: "Title must contain 3 to 100 characters."
        });
      }
      reminder.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 500) {
        return res.status(400).json({
          message: "Description cannot exceed 500 characters."
        });
      }
      reminder.description = description.trim();
    }

    if (category !== undefined) {
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({ message: "Invalid category." });
      }
      reminder.category = category;
    }

    if (dueDate !== undefined) {
      if (!validDate(dueDate)) {
        return res.status(400).json({ message: "Invalid due date." });
      }
      reminder.dueDate = new Date(dueDate);
    }

    if (priority !== undefined) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority." });
      }
      reminder.priority = priority;
    }

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status." });
      }

      reminder.status = status;
      reminder.completedAt =
        status === "Completed" ? new Date() : null;
    }

    await reminder.save();

    return res.status(200).json({
      success: true,
      message: "Reminder updated successfully.",
      reminder
    });
  } catch (error) {
    console.error("Update reminder error:", error);
    return res.status(500).json({
      message: "Unable to update reminder."
    });
  }
};

// PATCH: Mark a reminder completed or pending
export const toggleReminderStatus = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID." });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be Pending or Completed."
      });
    }

    const reminder = await Reminder.findOne({
      _id: id,
      farmer: farmerId
    });

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found." });
    }

    reminder.status = status;
    reminder.completedAt =
      status === "Completed" ? new Date() : null;

    await reminder.save();

    return res.status(200).json({
      success: true,
      message: `Reminder marked as ${status.toLowerCase()}.`,
      reminder
    });
  } catch (error) {
    console.error("Toggle reminder error:", error);
    return res.status(500).json({
      message: "Unable to update reminder status."
    });
  }
};

// DELETE: Delete a reminder
export const deleteReminder = async (req, res) => {
  try {
    const farmerId = getFarmerId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID." });
    }

    const reminder = await Reminder.findOneAndDelete({
      _id: id,
      farmer: farmerId
    });

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder deleted successfully."
    });
  } catch (error) {
    console.error("Delete reminder error:", error);
    return res.status(500).json({
      message: "Unable to delete reminder."
    });
  }
};
