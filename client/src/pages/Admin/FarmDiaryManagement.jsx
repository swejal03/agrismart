
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./FarmDiaryManagement.css";

const API_URL = "http://localhost:5000/api/admin/farm-diary";

const activityTypes = [
  "Soil Preparation",
  "Sowing",
  "Irrigation",
  "Fertilizer",
  "Pesticide",
  "Weeding",
  "Pruning",
  "Crop Monitoring",
  "Harvesting",
  "Equipment Maintenance",
  "Other"
];

const weatherTypes = [
  "Sunny",
  "Cloudy",
  "Rainy",
  "Windy",
  "Humid",
  "Other"
];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);

const FarmDiaryManagement = () => {
  const { token } = useAuth();

  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({
    totalEntries: 0,
    totalExpenses: 0,
    activityTypes: 0,
    farmerCount: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activityFilter, setActivityFilter] = useState("");
  const [weatherFilter, setWeatherFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) params.search = search.trim();
      if (activityFilter) params.activityType = activityFilter;
      if (weatherFilter) params.weather = weatherFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await axios.get(API_URL, {
        headers,
        params
      });

      setEntries(response.data.entries || []);

      setSummary(
        response.data.summary || {
          totalEntries: 0,
          totalExpenses: 0,
          activityTypes: 0,
          farmerCount: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load farm diary records."
      );
    } finally {
      setLoading(false);
    }
  }, [
    headers,
    search,
    activityFilter,
    weatherFilter,
    startDate,
    endDate
  ]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      setSelectedEntry(null);

      const response = await axios.get(`${API_URL}/${id}`, {
        headers
      });

      setSelectedEntry(response.data.entry);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load diary details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setActivityFilter("");
    setWeatherFilter("");
    setStartDate("");
    setEndDate("");
  };

  const closeDetails = () => {
    setSelectedEntry(null);
    setDetailLoading(false);
  };

  return (
    <div className="admin-farm-diary-page">

      {/* Header */}
      <div className="admin-diary-header">
        <div>
          <span className="admin-diary-eyebrow">
            FARMER ACTIVITY MANAGEMENT
          </span>

          <h1>Farm Diary Management</h1>

          <p>
            Monitor farming activities and daily records submitted by farmers.
          </p>
        </div>

        <button
          className="admin-diary-refresh-btn"
          onClick={fetchEntries}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          Refresh Records
        </button>
      </div>

      {error && (
        <div className="admin-diary-alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
          <button onClick={() => setError("")} aria-label="Close">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="admin-diary-stats">

        <div className="admin-diary-stat-card">
          <div className="admin-diary-stat-icon records">
            <i className="bi bi-journal-text"></i>
          </div>
          <div>
            <span>Total Diary Entries</span>
            <strong>{summary.totalEntries}</strong>
          </div>
        </div>

        <div className="admin-diary-stat-card">
          <div className="admin-diary-stat-icon farmers">
            <i className="bi bi-people-fill"></i>
          </div>
          <div>
            <span>Farmers Contributing</span>
            <strong>{summary.farmerCount}</strong>
          </div>
        </div>

        <div className="admin-diary-stat-card">
          <div className="admin-diary-stat-icon activities">
            <i className="bi bi-list-check"></i>
          </div>
          <div>
            <span>Activity Types</span>
            <strong>{summary.activityTypes}</strong>
          </div>
        </div>

        <div className="admin-diary-stat-card">
          <div className="admin-diary-stat-icon expenses">
            <i className="bi bi-currency-rupee"></i>
          </div>
          <div>
            <span>Recorded Expenses</span>
            <strong>{formatCurrency(summary.totalExpenses)}</strong>
          </div>
        </div>

      </div>

      {/* Records */}
      <section className="admin-diary-content">

        <div className="admin-diary-content-heading">
          <div>
            <h2>Farmers' Diary Records</h2>
            <p>Search, filter and view submitted farming activities.</p>
          </div>

          <span className="admin-diary-count">
            {entries.length} records
          </span>
        </div>

        {/* Filters */}
        <div className="admin-diary-filters">

          <div className="admin-diary-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search farmer, crop or activity..."
            />
          </div>

          <select
            value={activityFilter}
            onChange={(event) => setActivityFilter(event.target.value)}
          >
            <option value="">All Activities</option>
            {activityTypes.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={weatherFilter}
            onChange={(event) => setWeatherFilter(event.target.value)}
          >
            <option value="">All Weather</option>
            {weatherTypes.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            aria-label="Start date"
            title="Start date"
          />

          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => setEndDate(event.target.value)}
            aria-label="End date"
            title="End date"
          />

          <button
            className="admin-diary-clear-btn"
            onClick={clearFilters}
            type="button"
          >
            <i className="bi bi-x-circle"></i>
            Clear
          </button>

        </div>

        {/* Table */}
        {loading ? (
          <div className="admin-diary-empty">
            <div className="spinner-border text-success"></div>
            <p>Loading farm diary records...</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="admin-diary-empty">
            <i className="bi bi-journal-x"></i>
            <h3>No diary records found</h3>
            <p>There are no entries matching the selected filters.</p>
          </div>
        ) : (
          <div className="admin-diary-table-wrapper">
            <table className="admin-diary-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Activity</th>
                  <th>Crop</th>
                  <th>Activity Date</th>
                  <th>Weather</th>
                  <th>Expense</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {entries.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      <strong>
                        {entry.farmer?.name || "Farmer unavailable"}
                      </strong>
                      <small>{entry.farmer?.email || "—"}</small>
                    </td>

                    <td>
                      <strong>{entry.title}</strong>
                      <span className="admin-diary-activity">
                        {entry.activityType}
                      </span>
                    </td>

                    <td>{entry.cropName || "—"}</td>

                    <td>{formatDate(entry.activityDate)}</td>

                    <td>
                      <span className="admin-diary-weather">
                        <i className="bi bi-cloud-sun"></i>
                        {entry.weather || "—"}
                      </span>
                    </td>

                    <td className="admin-diary-expense">
                      {formatCurrency(entry.expense)}
                    </td>

                    <td>
                      <button
                        className="admin-diary-view-btn"
                        onClick={() => openDetails(entry._id)}
                      >
                        <i className="bi bi-eye-fill"></i>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* Detail Modal */}
      {(selectedEntry || detailLoading) && (
        <div
          className="admin-diary-modal-backdrop"
          onClick={closeDetails}
        >
          <div
            className="admin-diary-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-diary-modal-header">
              <div>
                <span>FARM DIARY DETAILS</span>
                <h2>{selectedEntry?.title || "Loading details..."}</h2>
              </div>

              <button onClick={closeDetails} aria-label="Close">
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {detailLoading ? (
              <div className="admin-diary-empty">
                <div className="spinner-border text-success"></div>
                <p>Loading details...</p>
              </div>
            ) : selectedEntry && (
              <div className="admin-diary-detail-body">

                <div className="admin-diary-detail-farmer">
                  <div className="admin-diary-farmer-icon">
                    <i className="bi bi-person-fill"></i>
                  </div>
                  <div>
                    <strong>
                      {selectedEntry.farmer?.name || "Farmer unavailable"}
                    </strong>
                    <span>{selectedEntry.farmer?.email || "—"}</span>
                    <span>{selectedEntry.farmer?.phone || "—"}</span>
                  </div>
                </div>

                <div className="admin-diary-detail-grid">
                  <div>
                    <span>Crop Name</span>
                    <strong>{selectedEntry.cropName || "—"}</strong>
                  </div>

                  <div>
                    <span>Activity Type</span>
                    <strong>{selectedEntry.activityType || "—"}</strong>
                  </div>

                  <div>
                    <span>Activity Date</span>
                    <strong>{formatDate(selectedEntry.activityDate)}</strong>
                  </div>

                  <div>
                    <span>Weather</span>
                    <strong>{selectedEntry.weather || "—"}</strong>
                  </div>

                  <div>
                    <span>Recorded Expense</span>
                    <strong>{formatCurrency(selectedEntry.expense)}</strong>
                  </div>

                  <div>
                    <span>Entry Created</span>
                    <strong>{formatDate(selectedEntry.createdAt)}</strong>
                  </div>
                </div>

                <div className="admin-diary-detail-text">
                  <h3>Description</h3>
                  <p>{selectedEntry.description || "No description provided."}</p>
                </div>

                <div className="admin-diary-detail-text">
                  <h3>Additional Notes</h3>
                  <p>{selectedEntry.notes || "No additional notes."}</p>
                </div>

              </div>
            )}

            <div className="admin-diary-modal-footer">
              <button onClick={closeDetails}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FarmDiaryManagement;
