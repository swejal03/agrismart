
import User from "../models/User.js";

// GET ALL FARMERS
export const getAllFarmers = async (req, res) => {
  try {
    const farmers = await User.find({ role: "farmer" })
      .select("-password")
      .sort({ createdAt: -1 });

    const formattedFarmers = farmers.map((farmer) => ({
      _id: farmer._id,
      name: farmer.name,
      email: farmer.email,
      phone: farmer.phone || "",
      location: farmer.location || "",
      farmSize: farmer.farmSize || "",
      isActive: farmer.isActive,
      joinedDate: farmer.createdAt || null,
    }));

    return res.status(200).json({
      success: true,
      count: formattedFarmers.length,
      farmers: formattedFarmers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch farmers.",
      error: error.message,
    });
  }
};

// ACTIVATE / DEACTIVATE FARMER
export const updateFarmerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status.",
      });
    }

    const farmer = await User.findOneAndUpdate(
      { _id: id, role: "farmer" },
      { $set: { isActive } },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Farmer account ${
        isActive ? "activated" : "deactivated"
      } successfully.`,
      farmer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update farmer status.",
      error: error.message,
    });
  }
};

// DELETE FARMER
export const deleteFarmer = async (req, res) => {
  try {
    const { id } = req.params;

    const farmer = await User.findOneAndDelete({
      _id: id,
      role: "farmer",
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farmer deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete farmer.",
      error: error.message,
    });
  }
};
