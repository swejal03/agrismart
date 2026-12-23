
import mongoose from "mongoose";

import User from "../models/User.js";
import Farm from "../models/Farm.js";
import Crop from "../models/Crop.js";
import CropInformation from "../models/CropInformation.js";
import CropAdvisory from "../models/CropAdvisory.js";
import Disease from "../models/Disease.js";

import CropPlan from "../models/CropPlan.js";
import GrowthRecord from "../models/GrowthRecord.js";
import Transaction from "../models/Transaction.js";
import Inventory from "../models/Inventory.js";
import Reminder from "../models/Reminder.js";
import CropProblem from "../models/CropProblem.js";

const getDateMatch = (from, to) => {
  const match = {};

  if (from || to) {
    match.createdAt = {};

    if (from) {
      match.createdAt.$gte = new Date(`${from}T00:00:00.000Z`);
    }

    if (to) {
      const endDate = new Date(`${to}T00:00:00.000Z`);
      endDate.setUTCDate(endDate.getUTCDate() + 1);
      match.createdAt.$lt = endDate;
    }
  }

  return match;
};

const groupBy = (Model, match, field) =>
  Model.aggregate([
    { $match: match },
    {
      $group: {
        _id: `$${field}`,
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1, _id: 1 } }
  ]);

const formatGroups = (items = []) =>
  items.map((item) => ({
    name: item._id || "Not specified",
    count: item.count || 0
  }));

const getMonthlyTrend = (Model, match) =>
  Model.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]);

const formatMonthlyTrend = (items = []) =>
  items.map((item) => ({
    month: `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
    count: item.count
  }));

export const getReports = async (req, res) => {
  try {
    const { from = "", to = "" } = req.query;

    if (from && Number.isNaN(Date.parse(`${from}T00:00:00.000Z`))) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date."
      });
    }

    if (to && Number.isNaN(Date.parse(`${to}T00:00:00.000Z`))) {
      return res.status(400).json({
        success: false,
        message: "Invalid end date."
      });
    }

    if (from && to && new Date(from) > new Date(to)) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date."
      });
    }

    const dateMatch = getDateMatch(from, to);
    const today = new Date();

    // Farm Diary uses the default Mongoose collection name.
    const diaryCollection = mongoose.connection.collection("farmdiaries");

    const [
      totalFarmers,
      activeFarmers,
      inactiveFarmers,
      totalFarms,
      farmArea,
      totalCrops,
      activeCrops,
      totalCropInformation,
      activeCropInformation,
      totalAdvisoryRequests,
      recommendationSummary,
      totalDiseases,

      farmerRegistrationTrend,
      farmersByLocation,
      farmsByDistrict,
      farmsBySoil,
      farmsByIrrigation,
      farmsByWaterSource,
      cropCategories,
      cropSeasons,
      cropWaterRequirements,
      cropInformationSoils,
      popularRecommendations,
      recommendationScores,
      advisoryTrend,
      diseaseSeverity,
      affectedCrops,

      totalCropPlans,
      cropPlanStatuses,
      growthHealth,
      growthStages,
      totalGrowthRecords,
      transactionSummary,
      transactionMonthly,
      inventorySummary,
      inventoryCategories,
      reminderStatuses,
      overdueReminders,
      reminderCategories,
      totalDiaryEntries,
      diaryMonthly,
      cropProblemStatuses,
      cropProblemSeverities,
      cropProblemTypes,
      totalCropProblems
    ] = await Promise.all([
      // Existing farmer and farm reports
      User.countDocuments({ role: "farmer", ...dateMatch }),
      User.countDocuments({ role: "farmer", isActive: true, ...dateMatch }),
      User.countDocuments({ role: "farmer", isActive: false, ...dateMatch }),

      Farm.countDocuments(dateMatch),

      Farm.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            totalAcres: {
              $sum: {
                $cond: [
                  { $eq: ["$landUnit", "Hectare"] },
                  { $multiply: ["$landArea", 2.47105] },
                  "$landArea"
                ]
              }
            },
            totalHectares: {
              $sum: {
                $cond: [
                  { $eq: ["$landUnit", "Acre"] },
                  { $divide: ["$landArea", 2.47105] },
                  "$landArea"
                ]
              }
            },
            averageAcres: {
              $avg: {
                $cond: [
                  { $eq: ["$landUnit", "Hectare"] },
                  { $multiply: ["$landArea", 2.47105] },
                  "$landArea"
                ]
              }
            }
          }
        }
      ]),

      Crop.countDocuments(dateMatch),
      Crop.countDocuments({ isActive: true, ...dateMatch }),
      CropInformation.countDocuments(dateMatch),
      CropInformation.countDocuments({ isActive: true, ...dateMatch }),
      CropAdvisory.countDocuments(dateMatch),

      CropAdvisory.aggregate([
        { $match: dateMatch },
        { $unwind: "$recommendations" },
        {
          $group: {
            _id: null,
            totalRecommendations: { $sum: 1 },
            averageSuitability: {
              $avg: "$recommendations.suitabilityScore"
            }
          }
        }
      ]),

      Disease.countDocuments(dateMatch),

      getMonthlyTrend(User, { role: "farmer", ...dateMatch }),
      groupBy(User, { role: "farmer", ...dateMatch }, "location"),
      groupBy(Farm, dateMatch, "district"),
      groupBy(Farm, dateMatch, "soilType"),
      groupBy(Farm, dateMatch, "irrigationType"),
      groupBy(Farm, dateMatch, "waterSource"),
      groupBy(CropInformation, dateMatch, "category"),
      groupBy(CropInformation, dateMatch, "season"),
      groupBy(CropInformation, dateMatch, "waterRequirement"),

      CropInformation.aggregate([
        { $match: dateMatch },
        { $unwind: "$soilTypes" },
        {
          $group: {
            _id: "$soilTypes",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1, _id: 1 } }
      ]),

      CropAdvisory.aggregate([
        { $match: dateMatch },
        { $unwind: "$recommendations" },
        {
          $group: {
            _id: "$recommendations.cropName",
            count: { $sum: 1 },
            averageSuitability: {
              $avg: "$recommendations.suitabilityScore"
            }
          }
        },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 10 }
      ]),

      CropAdvisory.aggregate([
        { $match: dateMatch },
        { $unwind: "$recommendations" },
        {
          $bucket: {
            groupBy: "$recommendations.suitabilityScore",
            boundaries: [0, 40, 60, 80, 101],
            default: "Other",
            output: { count: { $sum: 1 } }
          }
        }
      ]),

      getMonthlyTrend(CropAdvisory, dateMatch),
      groupBy(Disease, dateMatch, "severity"),

      Disease.aggregate([
        { $match: dateMatch },
        { $unwind: "$affectedCrops" },
        {
          $group: {
            _id: "$affectedCrops",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 10 }
      ]),

      // Crop planning
      CropPlan.countDocuments(dateMatch),
      groupBy(CropPlan, dateMatch, "status"),

      // Growth monitoring
      groupBy(GrowthRecord, dateMatch, "healthStatus"),
      groupBy(GrowthRecord, dateMatch, "growthStage"),
      GrowthRecord.countDocuments(dateMatch),

      // Expenses and income
      Transaction.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: "$type",
            totalAmount: { $sum: "$amount" },
            count: { $sum: 1 }
          }
        }
      ]),
      Transaction.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: {
              year: { $year: "$date" },
              month: { $month: "$date" },
              type: "$type"
            },
            totalAmount: { $sum: "$amount" }
          }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),

      // Inventory
      Inventory.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            totalItems: { $sum: 1 },
            totalStockValue: {
              $sum: {
                $multiply: [
                  { $ifNull: ["$quantity", 0] },
                  { $ifNull: ["$purchasePrice", 0] }
                ]
              }
            },
            lowStock: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ["$quantity", 0] },
                      { $lte: ["$quantity", "$minimumStock"] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            outOfStock: {
              $sum: {
                $cond: [{ $lte: ["$quantity", 0] }, 1, 0]
              }
            },
            inStock: {
              $sum: {
                $cond: [
                  { $gt: ["$quantity", "$minimumStock"] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]),
      groupBy(Inventory, dateMatch, "category"),

      // Reminders
      groupBy(Reminder, dateMatch, "status"),
      Reminder.countDocuments({
        ...dateMatch,
        status: "Pending",
        dueDate: { $lt: today }
      }),
      groupBy(Reminder, dateMatch, "category"),

      // Farm Diary
      diaryCollection.countDocuments(dateMatch),
      diaryCollection.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]).toArray(),

      // Crop problem reports
      groupBy(CropProblem, dateMatch, "status"),
      groupBy(CropProblem, dateMatch, "severity"),
      groupBy(CropProblem, dateMatch, "problemType"),
      CropProblem.countDocuments(dateMatch)
    ]);

    const recommendationData = recommendationSummary[0] || {};
    const farmAreaData = farmArea[0] || {};
    const inventoryData = inventorySummary[0] || {};

    const income = transactionSummary.find(
      (item) => item._id === "Income"
    )?.totalAmount || 0;

    const expenses = transactionSummary.find(
      (item) => item._id === "Expense"
    )?.totalAmount || 0;

    const transactionCount = transactionSummary.reduce(
      (sum, item) => sum + item.count,
      0
    );

    const monthlyFinancialMap = {};

    transactionMonthly.forEach((item) => {
      const month = `${item._id.year}-${String(item._id.month).padStart(2, "0")}`;

      if (!monthlyFinancialMap[month]) {
        monthlyFinancialMap[month] = {
          month,
          income: 0,
          expenses: 0
        };
      }

      if (item._id.type === "Income") {
        monthlyFinancialMap[month].income = item.totalAmount;
      } else {
        monthlyFinancialMap[month].expenses = item.totalAmount;
      }
    });

    const financialTrend = Object.values(monthlyFinancialMap).map((item) => ({
      ...item,
      profit: item.income - item.expenses
    }));

    const reminderStatusMap = Object.fromEntries(
      reminderStatuses.map((item) => [item.name, item.count])
    );

    const cropPlanStatusMap = Object.fromEntries(
      cropPlanStatuses.map((item) => [item.name, item.count])
    );

    const growthHealthMap = Object.fromEntries(
      growthHealth.map((item) => [item.name, item.count])
    );

    const problemStatusMap = Object.fromEntries(
      cropProblemStatuses.map((item) => [item.name, item.count])
    );

    const severityMap = Object.fromEntries(
      cropProblemSeverities.map((item) => [item.name, item.count])
    );

    const response = {
      success: true,
      filters: { from, to },

      summary: {
        totalFarmers,
        activeFarmers,
        inactiveFarmers,
        totalFarms,
        totalLandAcres: Number((farmAreaData.totalAcres || 0).toFixed(2)),
        totalLandHectares: Number((farmAreaData.totalHectares || 0).toFixed(2)),
        averageFarmSizeAcres: Number((farmAreaData.averageAcres || 0).toFixed(2)),
        totalCrops,
        activeCrops,
        totalCropInformation,
        activeCropInformation,
        totalAdvisoryRequests,
        totalRecommendations: recommendationData.totalRecommendations || 0,
        averageSuitability: Number(
          (recommendationData.averageSuitability || 0).toFixed(2)
        ),
        totalDiseases,

        totalCropPlans,
        totalGrowthRecords,
        totalTransactions: transactionCount,
        totalIncome: Number(income.toFixed(2)),
        totalExpenses: Number(expenses.toFixed(2)),
        netProfit: Number((income - expenses).toFixed(2)),

        totalInventoryItems: inventoryData.totalItems || 0,
        inventoryStockValue: Number(
          (inventoryData.totalStockValue || 0).toFixed(2)
        ),
        lowStockItems: inventoryData.lowStock || 0,
        outOfStockItems: inventoryData.outOfStock || 0,
        inStockItems: inventoryData.inStock || 0,

        totalReminders: reminderStatuses.reduce(
          (sum, item) => sum + item.count,
          0
        ),
        pendingReminders: reminderStatusMap.Pending || 0,
        completedReminders: reminderStatusMap.Completed || 0,
        overdueReminders,

        totalDiaryEntries,
        totalCropProblems,
        submittedCropProblems: problemStatusMap.Submitted || 0,
        underReviewCropProblems: problemStatusMap["Under Review"] || 0,
        adviceProvidedCropProblems: problemStatusMap["Advice Provided"] || 0,
        resolvedCropProblems: problemStatusMap.Resolved || 0,
        criticalCropProblems: severityMap.Critical || 0
      },

      farmerReports: {
        registrationTrend: formatMonthlyTrend(farmerRegistrationTrend),
        byLocation: formatGroups(farmersByLocation)
      },

      farmReports: {
        byDistrict: formatGroups(farmsByDistrict),
        bySoil: formatGroups(farmsBySoil),
        byIrrigation: formatGroups(farmsByIrrigation),
        byWaterSource: formatGroups(farmsByWaterSource)
      },

      cropReports: {
        byCategory: formatGroups(cropCategories),
        bySeason: formatGroups(cropSeasons),
        byWaterRequirement: formatGroups(cropWaterRequirements),
        bySoilType: formatGroups(cropInformationSoils)
      },

      recommendationReports: {
        popularCrops: popularRecommendations.map((item) => ({
          cropName: item._id || "Not specified",
          count: item.count,
          averageSuitability: Number(
            (item.averageSuitability || 0).toFixed(2)
          )
        })),
        suitabilityDistribution: recommendationScores.map((item) => ({
          range:
            typeof item._id === "number"
              ? `${item._id}% - ${item._id === 80 ? 100 : item._id + 39}%`
              : "Other",
          count: item.count
        })),
        monthlyRequests: formatMonthlyTrend(advisoryTrend)
      },

      diseaseReports: {
        bySeverity: formatGroups(diseaseSeverity),
        affectedCrops: formatGroups(affectedCrops).map((item) => ({
          cropName: item.name,
          count: item.count
        }))
      },

      cropPlanReports: {
        byStatus: formatGroups(cropPlanStatuses)
      },

      growthReports: {
        byHealthStatus: formatGroups(growthHealth),
        byGrowthStage: formatGroups(growthStages)
      },

      financeReports: {
        monthlyTrend: financialTrend
      },

      inventoryReports: {
        byCategory: formatGroups(inventoryCategories),
        stockStatus: [
          { name: "In Stock", count: inventoryData.inStock || 0 },
          { name: "Low Stock", count: inventoryData.lowStock || 0 },
          { name: "Out of Stock", count: inventoryData.outOfStock || 0 }
        ]
      },

      reminderReports: {
        byStatus: formatGroups(reminderStatuses),
        byCategory: formatGroups(reminderCategories),
        overdue: overdueReminders
      },

      diaryReports: {
        monthlyTrend: formatMonthlyTrend(diaryMonthly)
      },

      cropProblemReports: {
        byStatus: formatGroups(cropProblemStatuses),
        bySeverity: formatGroups(cropProblemSeverities),
        byProblemType: formatGroups(cropProblemTypes)
      }
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Reports API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate reports.",
      error: error.message
    });
  }
};
