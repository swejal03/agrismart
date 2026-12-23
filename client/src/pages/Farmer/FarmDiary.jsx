
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./FarmDiary.css";

const API_URL = "http://localhost:5000/api/farm-diary";

const activityOptions = [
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

const weatherOptions = [
  "Sunny",
  "Cloudy",
  "Rainy",
  "Windy",
  "Humid",
  "Other"
];

const initialForm = {
  title: "",
  cropName: "",
  activityType: "Irrigation",
  activityDate: new Date().toLocaleDateString("en-CA"),
  weather: "Sunny",
  description: "",
  expense: "0",
  notes: ""
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount || 0));

const activityIcon = (activity) => {
  const icons = {
    "Soil Preparation": "bi-layers",
    Sowing: "bi-flower1",
    Irrigation: "bi-droplet-half",
    Fertilizer: "bi-moisture",
    Pesticide: "bi-shield-check",
    Weeding: "bi-scissors",
    Pruning: "bi-tree",
    "Crop Monitoring": "bi-eye",
    Harvesting: "bi-basket",
    "Equipment Maintenance": "bi-tools",
    Other: "bi-journal-text"
  };

  return icons[activity] || "bi-journal-text";
};

const FarmDiary = () => {
  const { token } = useAuth();

  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({
    totalEntries: 0,
    totalExpenses: 0,
    activityTypes: 0
  });

  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [activityFilter, setActivityFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
    [token]
  );

  const loadEntries = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await axios.get(`${API_URL}/my`, authConfig);

      setEntries(response.data.entries || []);
      setSummary(
        response.data.summary || {
          totalEntries: 0,
          totalExpenses: 0,
          activityTypes: 0
        }
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load your farm diary."
      );
    } finally {
      setLoading(false);
    }
  }, [token, authConfig]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const openAddForm = () => {
    clearMessages();
    setForm({
      ...initialForm,
      activityDate: new Date().toLocaleDateString("en-CA")
    });
    setEditingId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (entry) => {
    clearMessages();

    setEditingId(entry._id);
    setForm({
      title: entry.title || "",
      cropName: entry.cropName || "",
      activityType: entry.activityType || "Other",
      activityDate: entry.activityDate
        ? new Date(entry.activityDate).toISOString().slice(0, 10)
        : "",
      weather: entry.weather || "Other",
      description: entry.description || "",
      expense: String(entry.expense ?? 0),
      notes: entry.notes || ""
    });

    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({
      ...initialForm,
      activityDate: new Date().toLocaleDateString("en-CA")
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearMessages();

    if (form.title.trim().length < 3) {
      setErrorMessage("Activity title must contain at least 3 characters.");
      return;
    }

    if (!form.activityDate) {
      setErrorMessage("Please select an activity date.");
      return;
    }

    if (!Number.isFinite(Number(form.expense)) || Number(form.expense) < 0) {
      setErrorMessage("Please enter a valid non-negative expense.");
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      cropName: form.cropName.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
      expense: Number(form.expense)
    };

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          authConfig
        );

        setSuccessMessage("Diary entry updated successfully.");
      } else {
        await axios.post(API_URL, payload, authConfig);

        setSuccessMessage("Diary entry added successfully.");
      }

      closeForm();
      await loadEntries();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to save your diary entry."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this diary entry?"
    );

    if (!confirmed) return;

    try {
      setActionId(id);
      clearMessages();

      await axios.delete(`${API_URL}/${id}`, authConfig);

      setSuccessMessage("Diary entry deleted successfully.");
      await loadEntries();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to delete diary entry."
      );
    } finally {
      setActionId(null);
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        entry.title?.toLowerCase().includes(searchText) ||
        entry.cropName?.toLowerCase().includes(searchText) ||
        entry.description?.toLowerCase().includes(searchText) ||
        entry.notes?.toLowerCase().includes(searchText);

      const matchesActivity =
        activityFilter === "All" ||
        entry.activityType === activityFilter;

      const entryMonth = entry.activityDate
        ? new Date(entry.activityDate).toISOString().slice(0, 7)
        : "";

      const matchesMonth =
        monthFilter === "All" || entryMonth === monthFilter;

      return matchesSearch && matchesActivity && matchesMonth;
    });
  }, [entries, search, activityFilter, monthFilter]);

  const availableMonths = useMemo(() => {
    const months = [
      ...new Set(
        entries
          .filter((entry) => entry.activityDate)
          .map((entry) =>
            new Date(entry.activityDate).toISOString().slice(0, 7)
          )
      )
    ];

    return months.sort((a, b) => b.localeCompare(a));
  }, [entries]);

  const monthLabel = (value) => {
    if (!value || value === "All") return "All Months";

    const [year, month] = value.split("-");

    return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
      "en-IN",
      { month: "long", year: "numeric" }
    );
  };

  if (loading) {
    return (
      <div className="farm-diary-loading">
        <div className="spinner-border text-success" role="status" />
        <p>Loading your farm diary...</p>
      </div>
    );
  }

  return (
    <div className="farm-diary-page">
      <div className="farm-diary-header">
        <div>
          <span className="farm-diary-eyebrow">
            YOUR DIGITAL FARM NOTEBOOK
          </span>
          <h1>Farm Diary</h1>
          <p>
            Record your daily farm activities, observations and expenses.
          </p>
        </div>

        <button
          type="button"
          className="farm-diary-add-btn"
          onClick={openAddForm}
        >
          <i className="bi bi-plus-lg" />
          Add Diary Entry
        </button>
      </div>

      {successMessage && (
        <div className="farm-diary-alert success">
          <i className="bi bi-check-circle-fill" />
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="farm-diary-alert error">
          <i className="bi bi-exclamation-circle-fill" />
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage("")} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      <div className="farm-diary-stats">
        <div className="farm-diary-stat-card">
          <div className="farm-diary-stat-icon entries">
            <i className="bi bi-journal-text" />
          </div>
          <div>
            <span>Total Entries</span>
            <h3>{summary.totalEntries}</h3>
            <small>Activities recorded</small>
          </div>
        </div>

        <div className="farm-diary-stat-card">
          <div className="farm-diary-stat-icon expenses">
            <i className="bi bi-wallet2" />
          </div>
          <div>
            <span>Total Recorded Expenses</span>
            <h3>{formatMoney(summary.totalExpenses)}</h3>
            <small>From diary entries</small>
          </div>
        </div>

        <div className="farm-diary-stat-card">
          <div className="farm-diary-stat-icon activities">
            <i className="bi bi-grid" />
          </div>
          <div>
            <span>Activity Types</span>
            <h3>{summary.activityTypes}</h3>
            <small>Different activities</small>
          </div>
        </div>
      </div>

      {showForm && (
        <section className="farm-diary-form-card">
          <div className="farm-diary-form-heading">
            <div>
              <span className="farm-diary-eyebrow">ACTIVITY INFORMATION</span>
              <h2>{editingId ? "Edit Diary Entry" : "Add New Diary Entry"}</h2>
              <p>Enter the details of your farm activity below.</p>
            </div>

            <button
              type="button"
              className="farm-diary-close-btn"
              onClick={closeForm}
              aria-label="Close form"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Activity Title *</label>
                <input
                  type="text"
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Irrigated the wheat field"
                  minLength={3}
                  maxLength={100}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Crop Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="cropName"
                  value={form.cropName}
                  onChange={handleChange}
                  placeholder="e.g. Wheat, Tomato, Sugarcane"
                  maxLength={80}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Activity Type *</label>
                <select
                  className="form-select"
                  name="activityType"
                  value={form.activityType}
                  onChange={handleChange}
                  required
                >
                  {activityOptions.map((activity) => (
                    <option key={activity} value={activity}>
                      {activity}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Activity Date *</label>
                <input
                  type="date"
                  className="form-control"
                  name="activityDate"
                  value={form.activityDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Weather Condition</label>
                <select
                  className="form-select"
                  name="weather"
                  value={form.weather}
                  onChange={handleChange}
                >
                  {weatherOptions.map((weather) => (
                    <option key={weather} value={weather}>
                      {weather}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Activity Expense (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  name="expense"
                  value={form.expense}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="e.g. 500"
                />
                <small className="farm-diary-field-hint">
                  Enter 0 if there was no expense.
                </small>
              </div>

              <div className="col-12">
                <label className="form-label">Activity Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  maxLength={1500}
                  placeholder="Describe what you did on the farm..."
                />
              </div>

              <div className="col-12">
                <label className="form-label">Additional Notes</label>
                <textarea
                  className="form-control"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="2"
                  maxLength={1000}
                  placeholder="Observations, crop condition, results or follow-up work..."
                />
              </div>
            </div>

            <div className="farm-diary-form-actions">
              <button
                type="button"
                className="farm-diary-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="farm-diary-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg" />
                    {editingId ? "Update Entry" : "Save Entry"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="farm-diary-records">
        <div className="farm-diary-records-heading">
          <div>
            <h2>Farm Activity History</h2>
            <p>Your recorded farm activities, arranged by date.</p>
          </div>

          <span className="farm-diary-record-count">
            {filteredEntries.length}{" "}
            {filteredEntries.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        <div className="farm-diary-filters">
          <div className="farm-diary-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search title, crop or notes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={activityFilter}
            onChange={(event) => setActivityFilter(event.target.value)}
          >
            <option value="All">All Activities</option>
            {activityOptions.map((activity) => (
              <option key={activity} value={activity}>
                {activity}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={monthFilter}
            onChange={(event) => setMonthFilter(event.target.value)}
          >
            <option value="All">All Months</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {monthLabel(month)}
              </option>
            ))}
          </select>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="farm-diary-empty">
            <div className="farm-diary-empty-icon">
              <i className="bi bi-journal-plus" />
            </div>
            <h3>No diary entries found</h3>
            <p>
              {entries.length === 0
                ? "Start maintaining your digital farm diary by adding your first activity."
                : "Try a different search term or filter."}
            </p>

            {entries.length === 0 && (
              <button
                type="button"
                className="farm-diary-save-btn"
                onClick={openAddForm}
              >
                <i className="bi bi-plus-lg" /> Add First Entry
              </button>
            )}
          </div>
        ) : (
          <div className="farm-diary-entry-list">
            {filteredEntries.map((entry) => (
              <article className="farm-diary-entry" key={entry._id}>
                <div className="farm-diary-entry-icon">
                  <i className={`bi ${activityIcon(entry.activityType)}`} />
                </div>

                <div className="farm-diary-entry-content">
                  <div className="farm-diary-entry-top">
                    <div>
                      <span className="farm-diary-activity-label">
                        {entry.activityType}
                      </span>
                      <h3>{entry.title}</h3>
                    </div>

                    <span className="farm-diary-entry-date">
                      <i className="bi bi-calendar3" />
                      {formatDate(entry.activityDate)}
                    </span>
                  </div>

                  {entry.cropName && (
                    <div className="farm-diary-crop-name">
                      <i className="bi bi-flower1" />
                      Crop: <strong>{entry.cropName}</strong>
                    </div>
                  )}

                  {entry.description && (
                    <p className="farm-diary-entry-description">
                      {entry.description}
                    </p>
                  )}

                  <div className="farm-diary-entry-details">
                    <span>
                      <i className="bi bi-cloud-sun" />
                      {entry.weather || "Other"}
                    </span>

                    <span>
                      <i className="bi bi-wallet2" />
                      Expense: {formatMoney(entry.expense)}
                    </span>
                  </div>

                  {entry.notes && (
                    <div className="farm-diary-notes">
                      <strong>
                        <i className="bi bi-sticky" /> Notes:
                      </strong>
                      <p>{entry.notes}</p>
                    </div>
                  )}
                </div>

                <div className="farm-diary-entry-actions">
                  <button
                    type="button"
                    className="farm-diary-edit-btn"
                    onClick={() => openEditForm(entry)}
                    title="Edit entry"
                  >
                    <i className="bi bi-pencil-square" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    className="farm-diary-delete-btn"
                    onClick={() => handleDelete(entry._id)}
                    disabled={actionId === entry._id}
                    title="Delete entry"
                  >
                    <i className="bi bi-trash3" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default FarmDiary;
