
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./Reports.css";

const API_URL = "http://localhost:5000/api/reports";

const number = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const percentage = (value) => `${Number(value || 0).toFixed(1)}%`;

const monthLabel = (value) => {
  if (!value) return "Unknown";
  const [year, month] = String(value).split("-");
  if (!year || !month) return value;

  return new Date(Number(year), Number(month) - 1).toLocaleDateString(
    "en-IN",
    { month: "short", year: "numeric" }
  );
};

const safeArray = (value) => (Array.isArray(value) ? value : []);

const firstArray = (...values) =>
  values.find((value) => Array.isArray(value)) || [];

const getName = (item, keys = ["name", "title", "category", "status"]) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) {
      return String(item[key]);
    }
  }
  return "Not specified";
};

const getCount = (item, keys = ["count", "total", "records", "value"]) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) {
      return Number(item[key]) || 0;
    }
  }
  return 0;
};

const scrollToSection = (id) => {
  document.getElementById(id)?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
};

const EmptyState = ({ message = "No records available for this period." }) => (
  <div className="reports-empty">
    <div className="reports-empty-icon">
      <i className="bi bi-bar-chart-line" />
    </div>
    <strong>No data to display</strong>
    <span>{message}</span>
  </div>
);

const SectionHeading = ({ eyebrow, title, description, id }) => (
  <div className="reports-section-heading" id={id}>
    <div>
      <span className="reports-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  </div>
);

const KpiCard = ({
  icon,
  label,
  value,
  note,
  color = "green",
  onClick
}) => (
  <button
    type="button"
    className={`reports-kpi reports-kpi-${color}`}
    onClick={onClick}
    title={`View ${label} analytics`}
  >
    <span className="reports-kpi-icon">
      <i className={`bi ${icon}`} />
    </span>
    <span className="reports-kpi-label">{label}</span>
    <strong>{value}</strong>
    <small>{note}</small>
    <span className="reports-kpi-link">
      Explore report <i className="bi bi-arrow-up-right" />
    </span>
  </button>
);

const ReportBars = ({
  title,
  description,
  items,
  nameKey = "name",
  countKey = "count",
  search = ""
}) => {
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return safeArray(items)
      .filter((item) => {
        if (!query) return true;
        return String(item?.[nameKey] ?? "Not specified")
          .toLowerCase()
          .includes(query);
      })
      .sort(
        (a, b) =>
          Number(b?.[countKey] || 0) - Number(a?.[countKey] || 0)
      );
  }, [items, nameKey, countKey, search]);

  const max = Math.max(
    ...filteredItems.map((item) => Number(item?.[countKey] || 0)),
    1
  );

  return (
    <section className="report-panel">
      <div className="report-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="report-total">
          {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
        </span>
      </div>

      {!filteredItems.length ? (
        <EmptyState message="Try changing the dashboard search or date range." />
      ) : (
        <div className="report-bars-list">
          {filteredItems.map((item, index) => {
            const count = Number(item?.[countKey] || 0);
            const width = Math.max(2, (count / max) * 100);

            return (
              <div className="report-bar-item" key={`${item?.[nameKey]}-${index}`}>
                <div className="report-bar-label">
                  <span>{item?.[nameKey] || "Not specified"}</span>
                  <strong>{number(count)}</strong>
                </div>
                <div className="report-bar-track">
                  <div
                    className="report-bar-fill"
                    style={{ width: `${width}%` }}
                    title={`${number(count)} records`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

const TrendPanel = ({
  title,
  description,
  items,
  valueKey = "count"
}) => {
  const trendItems = safeArray(items);
  const max = Math.max(
    ...trendItems.map((item) => Number(item?.[valueKey] || 0)),
    1
  );

  return (
    <section className="report-panel">
      <div className="report-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="report-total">{trendItems.length} periods</span>
      </div>

      {!trendItems.length ? (
        <EmptyState message="Monthly trend data will appear when records are available." />
      ) : (
        <div className="reports-trend-chart">
          {trendItems.map((item, index) => {
            const value = Number(item?.[valueKey] || 0);
            const height = Math.max(4, (value / max) * 100);
            const label = item.month || item.period || item._id || `Period ${index + 1}`;

            return (
              <div className="reports-trend-column" key={`${label}-${index}`}>
                <strong>{number(value)}</strong>
                <div className="reports-trend-bar-area">
                  <div
                    className="reports-trend-bar"
                    style={{ height: `${height}%` }}
                    title={`${number(value)} records`}
                  />
                </div>
                <span>{monthLabel(label)}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

const ReportTable = ({
  title,
  description,
  items,
  columns
}) => {
  const [sortKey, setSortKey] = useState(columns[0]?.key || "");
  const [sortDirection, setSortDirection] = useState("desc");
  const [search, setSearch] = useState("");

  const sortedItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...safeArray(items)]
      .filter((item) =>
        columns.some((column) =>
          String(item?.[column.key] ?? "")
            .toLowerCase()
            .includes(query)
        )
      )
      .sort((a, b) => {
        const first = a?.[sortKey];
        const second = b?.[sortKey];

        const firstNumber = Number(first);
        const secondNumber = Number(second);

        let result;

        if (
          first !== "" &&
          second !== "" &&
          Number.isFinite(firstNumber) &&
          Number.isFinite(secondNumber)
        ) {
          result = firstNumber - secondNumber;
        } else {
          result = String(first ?? "").localeCompare(String(second ?? ""), "en", {
            numeric: true,
            sensitivity: "base"
          });
        }

        return sortDirection === "asc" ? result : -result;
      });
  }, [items, columns, search, sortKey, sortDirection]);

  const changeSort = (key) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  };

  return (
    <section className="report-panel report-table-panel">
      <div className="report-panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="report-total">{sortedItems.length} records</span>
      </div>

      <div className="report-table-tools">
        <div className="report-table-search">
          <i className="bi bi-search" />
          <input
            type="search"
            placeholder="Search in this table..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <span>Click a column heading to sort</span>
      </div>

      {!sortedItems.length ? (
        <EmptyState message="No matching rows. Try another search term." />
      ) : (
        <div className="table-responsive">
          <table className="table report-table align-middle">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>
                    <button
                      type="button"
                      className="report-sort-button"
                      onClick={() => changeSort(column.key)}
                    >
                      {column.label}
                      <i
                        className={`bi ${
                          sortKey === column.key
                            ? sortDirection === "asc"
                              ? "bi-sort-up"
                              : "bi-sort-down"
                            : "bi-arrow-down-up"
                        }`}
                      />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedItems.map((item, index) => (
                <tr key={item._id || item.id || index}>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.render
                        ? column.render(item?.[column.key], item)
                        : item?.[column.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

const Reports = () => {
  const { token } = useAuth();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [appliedFrom, setAppliedFrom] = useState("");
  const [appliedTo, setAppliedTo] = useState("");

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [globalSearch, setGlobalSearch] = useState("");
  const [explorerType, setExplorerType] = useState("farmers");
  const [explorerSort, setExplorerSort] = useState("desc");

  const fetchReports = useCallback(async () => {
    if (!token) {
      setError("Your login session is not available. Please log in again.");
      setLoading(false);
      return;
    }

    setRefreshing(true);
    setError("");

    try {
      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          ...(appliedFrom && { from: appliedFrom }),
          ...(appliedTo && { to: appliedTo })
        }
      });

      setReportData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load reports. Check your backend connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, appliedFrom, appliedTo]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const summary = reportData?.summary || {};
  const farmer = reportData?.farmerReports || {};
  const farm = reportData?.farmReports || {};
  const crop = reportData?.cropReports || {};
  const recommendation = reportData?.recommendationReports || {};
  const disease = reportData?.diseaseReports || {};
  const cropPlan = reportData?.cropPlanReports || {};
  const growth = reportData?.growthReports || {};
  const finance = reportData?.financeReports || {};
  const inventory = reportData?.inventoryReports || {};
  const reminder = reportData?.reminderReports || {};
  const diary = reportData?.diaryReports || {};
  const cropProblem = reportData?.cropProblemReports || {};

  const dashboardSearch = globalSearch.trim().toLowerCase();

  const explorerDatasets = useMemo(() => {
    const normalize = (items, nameKeys, countKeys, extraKey) =>
      safeArray(items).map((item) => ({
        category: getName(item, nameKeys),
        records: getCount(item, countKeys),
        additional:
          extraKey && item?.[extraKey] !== undefined
            ? String(item[extraKey])
            : item?.averageSuitability !== undefined
              ? `${Number(item.averageSuitability).toFixed(1)}% average suitability`
              : "—"
      }));

    return {
      farmers: normalize(farmer.byLocation, ["name"], ["count"]),
      farms: normalize(farm.byDistrict, ["name"], ["count"]),
      crops: normalize(crop.byCategory, ["name"], ["count"]),
      recommendations: normalize(
        recommendation.popularCrops,
        ["cropName"],
        ["count"],
        "averageSuitability"
      ),
      diseases: normalize(disease.bySeverity, ["name"], ["count"]),
      cropPlans: normalize(
        firstArray(cropPlan.byStatus, cropPlan.statusBreakdown),
        ["name", "status"],
        ["count", "total"]
      ),
      growth: normalize(
        firstArray(growth.byHealthStatus, growth.healthStatus, growth.byStage, growth.byGrowthStage),
        ["name", "healthStatus", "stage", "growthStage"],
        ["count", "total"]
      ),
      finance: normalize(
        firstArray(finance.byCategory, finance.categoryBreakdown, finance.monthlyTrend),
        ["name", "category", "month", "period"],
        ["count", "total", "amount", "income"]
      ),
      inventory: normalize(
        firstArray(inventory.byStockStatus, inventory.stockStatus, inventory.byCategory),
        ["name", "status", "category"],
        ["count", "total", "items"]
      ),
      reminders: normalize(
        firstArray(reminder.byStatus, reminder.statusBreakdown, reminder.byCategory),
        ["name", "status", "category"],
        ["count", "total"]
      ),
      diary: normalize(
        firstArray(diary.monthlyTrend, diary.byCategory, diary.byActivity),
        ["month", "period", "name", "category"],
        ["count", "total", "entries"]
      ),
      cropProblems: normalize(
        firstArray(cropProblem.byStatus, cropProblem.bySeverity, cropProblem.byProblemType),
        ["name", "status", "severity", "problemType"],
        ["count", "total"]
      )
    };
  }, [
    farmer,
    farm,
    crop,
    recommendation,
    disease,
    cropPlan,
    growth,
    finance,
    inventory,
    reminder,
    diary,
    cropProblem
  ]);

  const explorerOptions = [
    { value: "farmers", label: "Farmers by location" },
    { value: "farms", label: "Farms by district" },
    { value: "crops", label: "Crop categories" },
    { value: "recommendations", label: "Recommended crops" },
    { value: "diseases", label: "Disease severity" },
    { value: "cropPlans", label: "Crop planning" },
    { value: "growth", label: "Growth monitoring" },
    { value: "finance", label: "Expenses & income" },
    { value: "inventory", label: "Inventory" },
    { value: "reminders", label: "Reminders" },
    { value: "diary", label: "Farm diary" },
    { value: "cropProblems", label: "Crop problem reports" }
  ];

  const explorerRows = useMemo(() => {
    const query = dashboardSearch;
    const rows = safeArray(explorerDatasets[explorerType]);

    return rows
      .filter((row) =>
        `${row.category} ${row.records} ${row.additional}`
          .toLowerCase()
          .includes(query)
      )
      .sort((a, b) =>
        explorerSort === "asc"
          ? a.records - b.records
          : b.records - a.records
      );
  }, [explorerDatasets, explorerType, dashboardSearch, explorerSort]);

  const totalExplorerRecords = explorerRows.reduce(
    (total, row) => total + Number(row.records || 0),
    0
  );

  const handleApplyFilters = () => {
    if (from && to && new Date(from) > new Date(to)) {
      setError("The start date cannot be after the end date.");
      return;
    }
    setAppliedFrom(from);
    setAppliedTo(to);
  };

  const handleResetFilters = () => {
    setFrom("");
    setTo("");
    setAppliedFrom("");
    setAppliedTo("");
  };

  const csvEscape = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const exportCSV = () => {
    if (!reportData) return;

    const rows = [
      ["AGRISMART - ADMIN ANALYTICS REPORT"],
      ["Generated on", new Date().toLocaleString("en-IN")],
      ["From date", appliedFrom || "All available dates"],
      ["To date", appliedTo || "All available dates"],
      [],
      ["KEY PERFORMANCE INDICATORS"],
      ["Metric", "Value"],
      ...Object.entries(summary),
      [],
      ["INTERACTIVE DATA EXPLORER"],
      ["Category", "Records", "Additional information"],
      ...explorerRows.map((row) => [
        row.category,
        row.records,
        row.additional
      ])
    ];

    const sections = [
      ["Farmer locations", farmer.byLocation],
      ["Farmer registration trend", farmer.registrationTrend],
      ["Farm districts", farm.byDistrict],
      ["Farm soil types", farm.bySoil],
      ["Farm irrigation", farm.byIrrigation],
      ["Farm water sources", farm.byWaterSource],
      ["Crop categories", crop.byCategory],
      ["Crop seasons", crop.bySeason],
      ["Crop water requirements", crop.byWaterRequirement],
      ["Crop soil suitability", crop.bySoilType],
      ["Popular recommended crops", recommendation.popularCrops],
      ["Recommendation suitability", recommendation.suitabilityDistribution],
      ["Disease severity", disease.bySeverity],
      ["Affected crops", disease.affectedCrops],
      ["Crop plan status", firstArray(cropPlan.byStatus, cropPlan.statusBreakdown)],
      ["Growth health", firstArray(growth.byHealthStatus, growth.healthStatus)],
      ["Growth stages", firstArray(growth.byStage, growth.byGrowthStage)],
      ["Finance categories", firstArray(finance.byCategory, finance.categoryBreakdown)],
      ["Inventory stock status", firstArray(inventory.byStockStatus, inventory.stockStatus)],
      ["Inventory categories", inventory.byCategory],
      ["Reminder status", firstArray(reminder.byStatus, reminder.statusBreakdown)],
      ["Reminder categories", reminder.byCategory],
      ["Farm diary trend", diary.monthlyTrend],
      ["Crop problem status", cropProblem.byStatus],
      ["Crop problem severity", cropProblem.bySeverity],
      ["Crop problem types", cropProblem.byProblemType]
    ];

    sections.forEach(([title, items]) => {
      if (!safeArray(items).length) return;
      rows.push([], [title], ["Category", "Count"]);
      items.forEach((item) => {
        rows.push([
          getName(item, [
            "name", "cropName", "range", "month", "period",
            "status", "category", "severity", "growthStage"
          ]),
          getCount(item, ["count", "total", "records", "amount", "entries"])
        ]);
      });
    });

    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "AgriSmart-Complete-Analytics-Report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="reports-loading">
        <div className="reports-loading-mark">
          <i className="bi bi-bar-chart-line-fill" />
        </div>
        <div className="spinner-border text-success" role="status" />
        <h3>Preparing your analytics</h3>
        <p>Collecting agriculture records from your database...</p>
      </div>
    );
  }

  return (
    <main className="reports-page">
      <header className="reports-hero">
        <div className="reports-hero-content">
          <div className="reports-hero-label">
            <i className="bi bi-activity" />
            AGRISMART INTELLIGENCE
          </div>
          <h1>Reports & <span>Analytics</span></h1>
          <p>
            A clear picture of your agriculture platform — farmers, land,
            crop advisory, farm operations and financial performance.
          </p>

          <div className="reports-hero-meta">
            <span><i className="bi bi-database-check" /> Live database insights</span>
            <span><i className="bi bi-shield-check" /> Admin overview</span>
            <span><i className="bi bi-calendar3" /> Date-based reporting</span>
          </div>
        </div>

        <div className="reports-hero-art" aria-hidden="true">
          <div className="reports-art-orbit reports-art-orbit-one" />
          <div className="reports-art-orbit reports-art-orbit-two" />
          <div className="reports-art-center">
            <i className="bi bi-graph-up-arrow" />
          </div>
          <span className="reports-art-leaf leaf-one"><i className="bi bi-leaf-fill" /></span>
          <span className="reports-art-leaf leaf-two"><i className="bi bi-flower1" /></span>
          <span className="reports-art-dot dot-one" />
          <span className="reports-art-dot dot-two" />
        </div>

        <div className="reports-hero-actions">
          <button
            type="button"
            className="reports-action reports-action-glass"
            onClick={fetchReports}
            disabled={refreshing}
          >
            <i className={`bi ${refreshing ? "bi-arrow-repeat" : "bi-arrow-clockwise"}`} />
            {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
          <button
            type="button"
            className="reports-action reports-action-light"
            onClick={exportCSV}
            disabled={!reportData}
          >
            <i className="bi bi-file-earmark-spreadsheet" />
            Export CSV
          </button>
          <button
            type="button"
            className="reports-action reports-action-glass"
            onClick={() => window.print()}
            disabled={!reportData}
          >
            <i className="bi bi-printer" />
            Print / PDF
          </button>
        </div>
      </header>

      {error && (
        <div className="reports-error">
          <i className="bi bi-exclamation-triangle-fill" />
          <span>{error}</span>
          <button type="button" onClick={fetchReports}>Try again</button>
        </div>
      )}

      <section className="reports-filter-panel">
        <div className="reports-filter-intro">
          <div className="reports-filter-icon"><i className="bi bi-sliders" /></div>
          <div>
            <h3>Reporting period</h3>
            <p>Choose a date range to refresh the report from your database.</p>
          </div>
        </div>

        <div className="reports-filter-controls">
          <label>
            <span>From date</span>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => setFrom(event.target.value)}
            />
          </label>
          <label>
            <span>To date</span>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="reports-filter-apply"
            onClick={handleApplyFilters}
            disabled={refreshing}
          >
            <i className="bi bi-funnel-fill" /> Apply filters
          </button>
          <button
            type="button"
            className="reports-filter-reset"
            onClick={handleResetFilters}
          >
            Reset
          </button>
        </div>
      </section>

      <div className="reports-applied-note">
        <i className="bi bi-calendar2-check" />
        <span>
          Current view: <strong>{appliedFrom || "All available dates"}</strong>
          {appliedTo && <> to <strong>{appliedTo}</strong></>}
          {!appliedTo && appliedFrom && " onward"}
        </span>
        {refreshing && <span className="reports-refreshing">Updating report...</span>}
      </div>

      {reportData && (
        <>
          <SectionHeading
            eyebrow="EXECUTIVE OVERVIEW"
            title="Your platform at a glance"
            description="Select any card to jump directly to its detailed analytics."
            id="overview"
          />

          <div className="reports-kpi-grid">
            <KpiCard
              icon="bi-people-fill"
              label="Total farmers"
              value={number(summary.totalFarmers)}
              note={`${number(summary.activeFarmers)} active · ${number(summary.inactiveFarmers)} inactive`}
              color="green"
              onClick={() => scrollToSection("farmer-analytics")}
            />
            <KpiCard
              icon="bi-house-door-fill"
              label="Registered farms"
              value={number(summary.totalFarms)}
              note={`${number(summary.totalLandAcres)} acres registered`}
              color="blue"
              onClick={() => scrollToSection("farm-analytics")}
            />
            <KpiCard
              icon="bi-flower1"
              label="Crop records"
              value={number(summary.totalCrops)}
              note={`${number(summary.activeCrops)} active crop records`}
              color="orange"
              onClick={() => scrollToSection("crop-analytics")}
            />
            <KpiCard
              icon="bi-lightbulb-fill"
              label="Recommendations"
              value={number(summary.totalRecommendations)}
              note={`${percentage(summary.averageSuitability)} average suitability`}
              color="purple"
              onClick={() => scrollToSection("advisory-analytics")}
            />
            <KpiCard
              icon="bi-bug-fill"
              label="Disease records"
              value={number(summary.totalDiseases)}
              note="Disease information entries"
              color="red"
              onClick={() => scrollToSection("disease-analytics")}
            />
            <KpiCard
              icon="bi-calendar2-week-fill"
              label="Crop plans"
              value={number(summary.totalCropPlans)}
              note="Farmer crop planning records"
              color="teal"
              onClick={() => scrollToSection("crop-plan-analytics")}
            />
            <KpiCard
              icon="bi-clipboard2-pulse-fill"
              label="Growth records"
              value={number(summary.totalGrowthRecords)}
              note="Crop growth observations"
              color="blue"
              onClick={() => scrollToSection("growth-analytics")}
            />
            <KpiCard
              icon="bi-currency-rupee"
              label="Net farm result"
              value={money(summary.netProfit)}
              note={`${money(summary.totalIncome)} income · ${money(summary.totalExpenses)} expenses`}
              color={Number(summary.netProfit || 0) >= 0 ? "green" : "red"}
              onClick={() => scrollToSection("finance-analytics")}
            />
            <KpiCard
              icon="bi-box-seam-fill"
              label="Inventory items"
              value={number(summary.totalInventoryItems)}
              note={`${number(summary.lowStockItems)} low · ${number(summary.outOfStockItems)} out of stock`}
              color="orange"
              onClick={() => scrollToSection("inventory-analytics")}
            />
            <KpiCard
              icon="bi-bell-fill"
              label="Pending reminders"
              value={number(summary.pendingReminders)}
              note={`${number(summary.overdueReminders)} overdue reminders`}
              color="purple"
              onClick={() => scrollToSection("reminder-analytics")}
            />
            <KpiCard
              icon="bi-journal-text"
              label="Farm diary entries"
              value={number(summary.totalDiaryEntries)}
              note="Recorded farm activities"
              color="teal"
              onClick={() => scrollToSection("diary-analytics")}
            />
            <KpiCard
              icon="bi-exclamation-diamond-fill"
              label="Crop problem reports"
              value={number(summary.totalCropProblems)}
              note={`${number(summary.criticalCropProblems)} critical reports`}
              color="red"
              onClick={() => scrollToSection("problem-analytics")}
            />
          </div>

          <section className="reports-insight-strip">
            <div className="reports-insight-icon"><i className="bi bi-lightbulb-fill" /></div>
            <div>
              <strong>Management insight</strong>
              <p>
                Use the date filter for period-based comparisons, then explore
                individual datasets below. Financial values are based on
                recorded transactions, not estimated crop yields.
              </p>
            </div>
          </section>

          <SectionHeading
            eyebrow="FARMER MANAGEMENT"
            title="Farmer analytics"
            description="Understand farmer registrations and the locations represented in your platform."
            id="farmer-analytics"
          />

          <div className="reports-content-grid">
            <TrendPanel
              title="Farmer registration trend"
              description="New farmer accounts recorded each month."
              items={farmer.registrationTrend}
            />
            <ReportBars
              title="Farmers by location"
              description="Distribution based on the location saved in farmer profiles."
              items={farmer.byLocation}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="LAND & FARM MANAGEMENT"
            title="Farm and land analytics"
            description="Review registered land, farm distribution and agricultural resources."
            id="farm-analytics"
          />

          <div className="reports-land-cards">
            <div>
              <span>Total registered land</span>
              <strong>{number(summary.totalLandAcres)} <small>acres</small></strong>
            </div>
            <div>
              <span>Equivalent land area</span>
              <strong>{number(summary.totalLandHectares)} <small>hectares</small></strong>
            </div>
            <div>
              <span>Average farm size</span>
              <strong>{number(summary.averageFarmSizeAcres)} <small>acres</small></strong>
            </div>
          </div>

          <div className="reports-content-grid reports-content-grid-two">
            <ReportBars title="Farms by district" description="Registered farms grouped by district." items={farm.byDistrict} search={dashboardSearch} />
            <ReportBars title="Farm soil types" description="Soil types entered in farm profiles." items={farm.bySoil} search={dashboardSearch} />
            <ReportBars title="Irrigation methods" description="Recorded irrigation arrangements." items={farm.byIrrigation} search={dashboardSearch} />
            <ReportBars title="Water sources" description="Water sources recorded for registered farms." items={farm.byWaterSource} search={dashboardSearch} />
          </div>

          <SectionHeading
            eyebrow="CROP KNOWLEDGE BASE"
            title="Crop information analytics"
            description="Explore crop categories, seasons, water requirements and soil suitability."
            id="crop-analytics"
          />

          <div className="reports-content-grid reports-content-grid-two">
            <ReportBars title="Crop categories" description="Crop information records by category." items={crop.byCategory} search={dashboardSearch} />
            <ReportBars title="Growing seasons" description="Crop records grouped by growing season." items={crop.bySeason} search={dashboardSearch} />
            <ReportBars title="Water requirements" description="Crop water requirement distribution." items={crop.byWaterRequirement} search={dashboardSearch} />
            <ReportBars title="Suitable soil types" description="Soil suitability entries. One crop may be suitable for multiple soil types." items={crop.bySoilType} search={dashboardSearch} />
          </div>

          <SectionHeading
            eyebrow="SMART AGRICULTURE ADVISORY"
            title="Recommendation performance"
            description="See advisory usage, crop recommendations and suitability patterns."
            id="advisory-analytics"
          />

          <div className="reports-highlight-cards">
            <div>
              <span>Advisory requests</span>
              <strong>{number(summary.totalAdvisoryRequests)}</strong>
            </div>
            <div>
              <span>Individual recommendations</span>
              <strong>{number(summary.totalRecommendations)}</strong>
            </div>
            <div>
              <span>Average suitability</span>
              <strong>{percentage(summary.averageSuitability)}</strong>
            </div>
          </div>

          <div className="reports-content-grid">
            <TrendPanel
              title="Monthly advisory activity"
              description="Number of advisory records created each month."
              items={recommendation.monthlyRequests}
            />
            <ReportBars
              title="Suitability score distribution"
              description="Recommendation count across suitability score ranges."
              items={recommendation.suitabilityDistribution}
              nameKey="range"
              search={dashboardSearch}
            />
          </div>

          <ReportTable
            title="Most recommended crops"
            description="Crops ranked by recommendation frequency. Use the search and sortable headings to explore."
            items={recommendation.popularCrops}
            columns={[
              { key: "cropName", label: "Crop name" },
              { key: "count", label: "Recommendations", render: (value) => number(value) },
              { key: "averageSuitability", label: "Average suitability", render: (value) => percentage(value) }
            ]}
          />

          <SectionHeading
            eyebrow="CROP HEALTH & DISEASE"
            title="Disease analytics"
            description="Review disease information records and the crops associated with them."
            id="disease-analytics"
          />

          <div className="reports-content-grid">
            <ReportBars title="Disease severity" description="Disease information grouped by severity." items={disease.bySeverity} search={dashboardSearch} />
            <ReportTable
              title="Crops associated with diseases"
              description="Number of disease information records listing each affected crop."
              items={disease.affectedCrops}
              columns={[
                { key: "cropName", label: "Affected crop" },
                { key: "count", label: "Disease records", render: (value) => number(value) }
              ]}
            />
          </div>

          <SectionHeading
            eyebrow="FARMER ACTIVITY"
            title="Crop planning analytics"
            description="Understand how farmers are planning and progressing their crop cycles."
            id="crop-plan-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Total crop plans</span><strong>{number(summary.totalCropPlans)}</strong></div>
            <div><span>Tasks recorded</span><strong>{number(cropPlan.totalTasks)}</strong></div>
            <div><span>Completed tasks</span><strong>{number(cropPlan.completedTasks)}</strong></div>
          </div>

          <div className="reports-content-grid">
            <ReportBars
              title="Crop plans by status"
              description="Plans grouped by their current lifecycle status."
              items={firstArray(cropPlan.byStatus, cropPlan.statusBreakdown)}
              search={dashboardSearch}
            />
            <ReportBars
              title="Crop plan activity"
              description="Additional crop planning categories, when available in the report response."
              items={firstArray(cropPlan.bySeason, cropPlan.byCrop)}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="CROP DEVELOPMENT"
            title="Growth monitoring analytics"
            description="Monitor crop health observations and recorded growth stages."
            id="growth-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Growth observations</span><strong>{number(summary.totalGrowthRecords)}</strong></div>
            <div><span>Healthy records</span><strong>{number(growth.healthyCount)}</strong></div>
            <div><span>Needs attention / diseased</span><strong>{number(growth.attentionCount)}</strong></div>
          </div>

          <div className="reports-content-grid">
            <ReportBars
              title="Crop health status"
              description="Observations grouped by recorded health status."
              items={firstArray(growth.byHealthStatus, growth.healthStatus)}
              search={dashboardSearch}
            />
            <ReportBars
              title="Growth stages"
              description="Crop observations grouped by development stage."
              items={firstArray(growth.byStage, growth.byGrowthStage)}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="FINANCIAL PERFORMANCE"
            title="Expenses and income"
            description="Review recorded farm transactions and understand the income-expense position."
            id="finance-analytics"
          />

          <div className="reports-finance-grid">
            <div className="finance-card finance-income">
              <span><i className="bi bi-arrow-down-left-circle-fill" /> Total income</span>
              <strong>{money(summary.totalIncome)}</strong>
              <small>Income transactions recorded</small>
            </div>
            <div className="finance-card finance-expense">
              <span><i className="bi bi-arrow-up-right-circle-fill" /> Total expenses</span>
              <strong>{money(summary.totalExpenses)}</strong>
              <small>Expense transactions recorded</small>
            </div>
            <div className={`finance-card ${Number(summary.netProfit || 0) >= 0 ? "finance-profit" : "finance-loss"}`}>
              <span><i className="bi bi-wallet2" /> Net result</span>
              <strong>{money(summary.netProfit)}</strong>
              <small>{Number(summary.netProfit || 0) >= 0 ? "Income exceeds expenses" : "Expenses exceed income"}</small>
            </div>
          </div>

          <div className="reports-content-grid">
            <ReportBars
              title="Transactions by category"
              description="Financial categories represented in the report data."
              items={firstArray(finance.byCategory, finance.categoryBreakdown)}
              search={dashboardSearch}
              nameKey="name"
              countKey="count"
            />
            <TrendPanel
              title="Monthly financial activity"
              description="Monthly transaction trend, if supplied by the report API."
              items={firstArray(finance.monthlyTrend, finance.monthlyTransactions)}
              valueKey="amount"
            />
          </div>

          <SectionHeading
            eyebrow="RESOURCE MANAGEMENT"
            title="Inventory monitoring"
            description="Understand stock availability and identify items that may need replenishment."
            id="inventory-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Total inventory items</span><strong>{number(summary.totalInventoryItems)}</strong></div>
            <div><span>Low stock items</span><strong>{number(summary.lowStockItems)}</strong></div>
            <div><span>Out of stock</span><strong>{number(summary.outOfStockItems)}</strong></div>
            <div><span>Estimated stock value</span><strong>{money(summary.inventoryStockValue)}</strong></div>
          </div>

          <div className="reports-content-grid">
            <ReportBars
              title="Stock condition"
              description="Inventory items grouped by current stock condition."
              items={firstArray(inventory.byStockStatus, inventory.stockStatus)}
              search={dashboardSearch}
            />
            <ReportBars
              title="Inventory categories"
              description="Items grouped by their inventory category."
              items={inventory.byCategory}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="TASK & SCHEDULE MANAGEMENT"
            title="Reminder analytics"
            description="Review farmer reminders, pending tasks and overdue schedules."
            id="reminder-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Total reminders</span><strong>{number(summary.totalReminders)}</strong></div>
            <div><span>Pending</span><strong>{number(summary.pendingReminders)}</strong></div>
            <div><span>Completed</span><strong>{number(summary.completedReminders)}</strong></div>
            <div><span>Overdue</span><strong>{number(summary.overdueReminders)}</strong></div>
          </div>

          <div className="reports-content-grid">
            <ReportBars
              title="Reminder status"
              description="Reminders grouped by pending or completed status."
              items={firstArray(reminder.byStatus, reminder.statusBreakdown)}
              search={dashboardSearch}
            />
            <ReportBars
              title="Reminder categories"
              description="Reminders grouped by agricultural activity."
              items={reminder.byCategory}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="FARM ACTIVITY JOURNAL"
            title="Farm diary analytics"
            description="A view of the farm activities farmers have recorded in their diaries."
            id="diary-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Total diary entries</span><strong>{number(summary.totalDiaryEntries)}</strong></div>
            <div><span>Monthly entries</span><strong>{number(diary.currentMonthEntries)}</strong></div>
            <div><span>Activity categories</span><strong>{number(diary.categoryCount)}</strong></div>
          </div>

          <div className="reports-content-grid">
            <TrendPanel
              title="Farm diary activity trend"
              description="Monthly diary entries, where monthly trend data is available."
              items={diary.monthlyTrend}
            />
            <ReportBars
              title="Diary activity categories"
              description="Recorded diary entries grouped by activity type."
              items={firstArray(diary.byCategory, diary.byActivity)}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="FIELD ISSUE TRACKING"
            title="Crop problem reports"
            description="Track farmer-submitted crop problems, severity levels and review progress."
            id="problem-analytics"
          />

          <div className="reports-module-stats">
            <div><span>Total reports</span><strong>{number(summary.totalCropProblems)}</strong></div>
            <div><span>Submitted</span><strong>{number(summary.submittedCropProblems)}</strong></div>
            <div><span>Under review</span><strong>{number(summary.underReviewCropProblems)}</strong></div>
            <div><span>Critical reports</span><strong>{number(summary.criticalCropProblems)}</strong></div>
          </div>

          <div className="reports-content-grid reports-content-grid-three">
            <ReportBars
              title="Reports by status"
              description="Progress of farmer-submitted problem reports."
              items={cropProblem.byStatus}
              search={dashboardSearch}
            />
            <ReportBars
              title="Reports by severity"
              description="Reported issues grouped by severity."
              items={cropProblem.bySeverity}
              search={dashboardSearch}
            />
            <ReportBars
              title="Problem types"
              description="Reported agricultural problem categories."
              items={cropProblem.byProblemType}
              search={dashboardSearch}
            />
          </div>

          <SectionHeading
            eyebrow="INTERACTIVE REPORT EXPLORER"
            title="Explore and sort your data"
            description="Choose a report dataset, search within it and sort the results without leaving the dashboard."
            id="data-explorer"
          />

          <section className="report-panel reports-explorer">
            <div className="reports-explorer-controls">
              <label>
                <span>Choose dataset</span>
                <select
                  value={explorerType}
                  onChange={(event) => setExplorerType(event.target.value)}
                >
                  {explorerOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="reports-explorer-search">
                <span>Search all visible columns</span>
                <div>
                  <i className="bi bi-search" />
                  <input
                    type="search"
                    placeholder="Search category or value..."
                    value={globalSearch}
                    onChange={(event) => setGlobalSearch(event.target.value)}
                  />
                </div>
              </label>

              <label>
                <span>Sort by record count</span>
                <select
                  value={explorerSort}
                  onChange={(event) => setExplorerSort(event.target.value)}
                >
                  <option value="desc">Highest first</option>
                  <option value="asc">Lowest first</option>
                </select>
              </label>
            </div>

            <div className="reports-explorer-summary">
              <div>
                <span>Matching rows</span>
                <strong>{number(explorerRows.length)}</strong>
              </div>
              <div>
                <span>Total records in view</span>
                <strong>{number(totalExplorerRecords)}</strong>
              </div>
              <div>
                <span>Dataset</span>
                <strong>{explorerOptions.find((item) => item.value === explorerType)?.label}</strong>
              </div>
            </div>

            {!explorerRows.length ? (
              <EmptyState message="This dataset has no matching records. Choose another dataset or clear the search." />
            ) : (
              <div className="table-responsive">
                <table className="table report-table align-middle">
                  <thead>
                    <tr>
                      <th>Category / Status</th>
                      <th>Record count</th>
                      <th>Additional information</th>
                    </tr>
                  </thead>
                  <tbody>
                    {explorerRows.map((row, index) => (
                      <tr key={`${row.category}-${index}`}>
                        <td><strong>{row.category}</strong></td>
                        <td>{number(row.records)}</td>
                        <td>{row.additional}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="reports-methodology">
            <i className="bi bi-info-circle-fill" />
            <div>
              <strong>How to read these reports</strong>
              <p>
                All figures are based on records returned by your AgriSmart
                reports API. Farm area is normalized using 1 hectare =
                2.47105 acres. Recommendation suitability is an average score
                when provided by the API. Financial net result is total income
                minus total expenses. Inventory stock value is an estimated
                purchase value. Empty charts indicate that no corresponding
                records were returned for the selected period.
              </p>
            </div>
          </div>
        </>
      )}
    </main>
  );
};

export default Reports;
