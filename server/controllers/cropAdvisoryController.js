
import CropAdvisory from "../models/CropAdvisory.js";

// Crop recommendation database
const cropDatabase = [
  {
    cropName: "Wheat",
    category: "Cereal",
    soil: ["Loamy", "Alluvial", "Black"],
    seasons: ["Rabi"],
    water: "Medium",
    duration: 120,
    tips: [
      "Prepare a fine and level seedbed.",
      "Use certified wheat seeds.",
      "Avoid waterlogging.",
      "Monitor for rust and aphid attacks.",
    ],
  },
  {
    cropName: "Rice",
    category: "Cereal",
    soil: ["Clay", "Alluvial", "Loamy"],
    seasons: ["Kharif"],
    water: "High",
    duration: 140,
    tips: [
      "Use suitable certified rice varieties.",
      "Maintain appropriate field moisture.",
      "Monitor weeds regularly.",
      "Follow recommended fertilizer doses.",
    ],
  },
  {
    cropName: "Maize",
    category: "Cereal",
    soil: ["Loamy", "Black", "Alluvial"],
    seasons: ["Kharif", "Rabi", "Zaid"],
    water: "Medium",
    duration: 100,
    tips: [
      "Use quality maize seeds.",
      "Maintain proper plant spacing.",
      "Avoid water stagnation.",
      "Monitor for fall armyworm.",
    ],
  },
  {
    cropName: "Cotton",
    category: "Commercial",
    soil: ["Black", "Loamy"],
    seasons: ["Kharif"],
    water: "Medium",
    duration: 160,
    tips: [
      "Use regionally recommended cotton varieties.",
      "Ensure proper drainage.",
      "Monitor sucking pests.",
      "Follow integrated pest management.",
    ],
  },
  {
    cropName: "Soybean",
    category: "Oilseed",
    soil: ["Black", "Loamy"],
    seasons: ["Kharif"],
    water: "Medium",
    duration: 100,
    tips: [
      "Use certified soybean seeds.",
      "Ensure good soil drainage.",
      "Use recommended seed treatment.",
      "Avoid excessive irrigation.",
    ],
  },
  {
    cropName: "Gram",
    category: "Pulse",
    soil: ["Black", "Loamy", "Alluvial"],
    seasons: ["Rabi"],
    water: "Low",
    duration: 110,
    tips: [
      "Use healthy certified seeds.",
      "Avoid excessive irrigation.",
      "Maintain proper plant spacing.",
      "Monitor pod borer infestation.",
    ],
  },
  {
    cropName: "Groundnut",
    category: "Oilseed",
    soil: ["Sandy", "Loamy"],
    seasons: ["Kharif", "Rabi"],
    water: "Medium",
    duration: 110,
    tips: [
      "Use quality groundnut seeds.",
      "Ensure loose and well-drained soil.",
      "Maintain uniform soil moisture.",
      "Harvest at proper maturity.",
    ],
  },
  {
    cropName: "Sugarcane",
    category: "Commercial",
    soil: ["Black", "Loamy", "Alluvial"],
    seasons: ["Kharif", "Rabi"],
    water: "High",
    duration: 300,
    tips: [
      "Select healthy planting material.",
      "Maintain adequate soil moisture.",
      "Apply nutrients according to soil testing.",
      "Monitor early shoot borer.",
    ],
  },
  {
    cropName: "Tomato",
    category: "Vegetable",
    soil: ["Loamy", "Sandy", "Alluvial"],
    seasons: ["Kharif", "Rabi", "Zaid"],
    water: "Medium",
    duration: 90,
    tips: [
      "Use healthy seedlings.",
      "Provide proper plant support.",
      "Avoid waterlogging.",
      "Monitor fungal diseases and fruit borer.",
    ],
  },
  {
    cropName: "Onion",
    category: "Vegetable",
    soil: ["Loamy", "Alluvial"],
    seasons: ["Kharif", "Rabi"],
    water: "Medium",
    duration: 120,
    tips: [
      "Use healthy onion seedlings.",
      "Maintain proper spacing.",
      "Avoid excess irrigation.",
      "Ensure proper curing after harvest.",
    ],
  },
  {
    cropName: "Millet",
    category: "Cereal",
    soil: ["Sandy", "Black", "Loamy"],
    seasons: ["Kharif", "Rabi"],
    water: "Low",
    duration: 90,
    tips: [
      "Use drought-tolerant varieties.",
      "Prepare a suitable seedbed.",
      "Avoid excessive irrigation.",
      "Control weeds during early growth.",
    ],
  },
];

// Calculate suitability
const calculateSuitability = (crop, input) => {
  let score = 0;
  let reasons = [];

  const normalize = (value) =>
    value.toLowerCase().trim();

  // Soil compatibility: 40 points
  const soilMatch = crop.soil.some(
    (soil) => normalize(soil) === normalize(input.soilType)
  );

  if (soilMatch) {
    score += 40;
    reasons.push("Suitable soil type.");
  }

  // Season compatibility: 30 points
  if (crop.seasons.includes(input.season)) {
    score += 30;
    reasons.push("Suitable growing season.");
  }

  // Water compatibility: 20 points
  const waterOrder = {
    Low: 1,
    Medium: 2,
    High: 3,
  };

  const required = waterOrder[crop.water];
  const available = waterOrder[input.waterAvailability];

  if (required <= available) {
    score += 20;
    reasons.push("Water availability is suitable.");
  } else if (required === available + 1) {
    score += 5;
    reasons.push("Additional irrigation may be required.");
  }

  // Category preference: 10 points
  if (
    input.preferredCategory === "Any" ||
    input.preferredCategory === crop.category
  ) {
    score += 10;
    reasons.push("Matches preferred crop category.");
  }

  return {
    score,
    reason: reasons.join(" "),
  };
};

// GENERATE ADVISORY
export const generateAdvisory = async (req, res) => {
  try {
    const {
      soilType,
      season,
      waterAvailability,
      landArea,
      location,
      preferredCategory,
    } = req.body;

    if (
      !soilType ||
      !season ||
      !waterAvailability ||
      !location ||
      !landArea
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    if (
      !["Low", "Medium", "High"].includes(waterAvailability)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid water availability.",
      });
    }

    if (
      !["Kharif", "Rabi", "Zaid"].includes(season)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid growing season.",
      });
    }

    const area = Number(landArea);

    if (!Number.isFinite(area) || area < 0.1 || area > 10000) {
      return res.status(400).json({
        success: false,
        message: "Land area must be between 0.1 and 10000 acres.",
      });
    }

    const allowedCategories = [
      "Any",
      "Cereal",
      "Pulse",
      "Commercial",
      "Oilseed",
      "Vegetable",
      "Fruit",
      "Spice",
    ];

    const category = preferredCategory || "Any";

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop category.",
      });
    }

    const input = {
      soilType: soilType.trim(),
      season,
      waterAvailability,
      preferredCategory: category,
    };

    const recommendations = cropDatabase
      .map((crop) => {
        const result = calculateSuitability(crop, input);

        return {
          cropName: crop.cropName,
          category: crop.category,
          duration: crop.duration,
          waterRequirement: crop.water,
          suitabilityScore: result.score,
          reason: result.reason,
          tips: crop.tips,
        };
      })
      .filter((crop) => crop.suitabilityScore >= 40)
      .sort(
        (a, b) => b.suitabilityScore - a.suitabilityScore
      )
      .slice(0, 5);

    const advisory = await CropAdvisory.create({
      farmer: req.user._id,
      soilType: input.soilType,
      season,
      waterAvailability,
      landArea: area,
      location: location.trim(),
      preferredCategory: category,
      recommendations,
    });

    return res.status(201).json({
      success: true,
      message: recommendations.length
        ? "Crop advisory generated successfully."
        : "No suitable crops found for the given conditions.",
      advisory,
    });
  } catch (error) {
    console.error("Generate Advisory Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate crop advisory.",
    });
  }
};

// FARMER: GET OWN ADVISORY HISTORY
export const getMyAdvisories = async (req, res) => {
  try {
    const advisories = await CropAdvisory.find({
      farmer: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: advisories.length,
      advisories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch advisory history.",
    });
  }
};

// ADMIN: GET ALL ADVISORIES
export const getAllAdvisories = async (req, res) => {
  try {
    const advisories = await CropAdvisory.find()
      .populate("farmer", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: advisories.length,
      advisories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch all advisories.",
    });
  }
};

// GET SINGLE ADVISORY
export const getAdvisoryById = async (req, res) => {
  try {
    const advisory = await CropAdvisory.findById(req.params.id)
      .populate("farmer", "name email");

    if (!advisory) {
      return res.status(404).json({
        success: false,
        message: "Advisory not found.",
      });
    }

    const isOwner =
      advisory.farmer._id.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    res.status(200).json({
      success: true,
      advisory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch advisory.",
    });
  }
};
