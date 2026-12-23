
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./GrowthMonitoring.css";

const API = "http://localhost:5000/api";

const stages = [
  "Germination",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Fruiting",
  "Maturity",
  "Harvest-ready"
];

const healthOptions = [
  "Healthy",
  "Needs Attention",
  "Diseased"
];

const leafColors = [
  "Green",
  "Light Green",
  "Yellow",
  "Brown",
  "Other"
];

const emptyForm = {
  cropPlan: "",
  observationDate: new Date().toLocaleDateString("en-CA"),
  growthStage: "Germination",
  plantHeight: "",
  healthStatus: "Healthy",
  leafColor: "Green",
  notes: "",
  recommendedAction: ""
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const GrowthMonitoring = () => {
  const { token } = useAuth();

  const [plans, setPlans] = useState([]);
  const [records, setRecords] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const headers = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
    [token]
  );

  // Load crop plans and growth records
  const loadData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [planResponse, recordResponse] = await Promise.all([
        axios.get(`${API}/crop-plans/my`, headers),
        axios.get(`${API}/growth-monitoring/my`, headers)
      ]);

      setPlans(planResponse.data.plans || []);
      setRecords(recordResponse.data.records || []);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [token, headers]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // Open create form
  const openCreateForm = () => {
    setForm({
      ...emptyForm,
      cropPlan: plans[0]?._id || ""
    });

    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Open edit form
  const openEditForm = (record) => {
    setForm({
      cropPlan: record.cropPlan?._id || "",
      observationDate: record.observationDate
        ? new Date(record.observationDate).toLocaleDateString("en-CA")
        : "",
      growthStage: record.growthStage || "Germination",
      plantHeight: record.plantHeight ?? "",
      healthStatus: record.healthStatus || "Healthy",
      leafColor: record.leafColor || "Green",
      notes: record.notes || "",
      recommendedAction: record.recommendedAction || ""
    });

    setEditingId(record._id);
    setShowForm(true);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit create or update
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.cropPlan) {
      setError("Please select a crop plan.");
      return;
    }

    if (!form.observationDate) {
      setError("Please select an observation date.");
      return;
    }

    if (
      form.plantHeight !== "" &&
      (!Number.isFinite(Number(form.plantHeight)) ||
        Number(form.plantHeight) <= 0)
    ) {
      setError("Plant height must be greater than zero.");
      return;
    }

    const payload = {
      ...form,
      plantHeight:
        form.plantHeight === "" ? null : Number(form.plantHeight)
    };

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API}/growth-monitoring/${editingId}`,
          payload,
          headers
        );

        setMessage("Growth record updated successfully.");
      } else {
        await axios.post(
          `${API}/growth-monitoring`,
          payload,
          headers
        );

        setMessage("Growth record added successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Delete growth record
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this growth record?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API}/growth-monitoring/${id}`,
        headers
      );

      setRecords((previous) =>
        previous.filter((record) => record._id !== id)
      );

      setMessage("Growth record deleted successfully.");
      setError("");
    } catch (err) {
      setError(getError(err));
    }
  };

  // Statistics
  const healthyCount = records.filter(
    (record) => record.healthStatus === "Healthy"
  ).length;

  const attentionCount = records.filter(
    (record) =>
      record.healthStatus === "Needs Attention" ||
      record.healthStatus === "Diseased"
  ).length;

  const uniqueCrops = new Set(
    records.map((record) => record.cropPlan?._id).filter(Boolean)
  ).size;

  const stats = [
    {
      title: "Total Records",
      value: records.length,
      icon: "bi-journal-check",
      color: "green"
    },
    {
      title: "Crops Monitored",
      value: uniqueCrops,
      icon: "bi-flower1",
      color: "blue"
    },
    {
      title: "Healthy Records",
      value: healthyCount,
      icon: "bi-heart-pulse",
      color: "purple"
    },
    {
      title: "Need Attention",
      value: attentionCount,
      icon: "bi-exclamation-triangle",
      color: "orange"
    }
  ];

  // Search and filter
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const cropName = record.cropPlan?.cropName || "";
      const searchText = search.toLowerCase();

      const matchesSearch =
        cropName.toLowerCase().includes(searchText) ||
        record.growthStage.toLowerCase().includes(searchText) ||
        record.healthStatus.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" || record.healthStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter]);

  // Group records by crop plan
  const groupedRecords = useMemo(() => {
    const groups = {};

    filteredRecords.forEach((record) => {
      const cropId = record.cropPlan?._id || "unknown";

      if (!groups[cropId]) {
        groups[cropId] = {
          cropName: record.cropPlan?.cropName || "Unknown Crop",
          farmName: record.cropPlan?.farm?.farmName || "Registered Farm",
          records: []
        };
      }

      groups[cropId].records.push(record);
    });

    return Object.entries(groups);
  }, [filteredRecords]);

  if (loading) {
    return (
      <div className="growth-page">
        <div className="growth-loading">
          <div className="spinner-border text-success"></div>
          <p>Loading growth monitoring...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="growth-page">
      {/* Header */}
      <div className="growth-header">
        <div>
          <span className="growth-eyebrow">
            SMART FARM MANAGEMENT
          </span>

          <h2>Growth Monitoring</h2>

          <p>
            Monitor crop development, record plant health
            and track growth throughout the season.
          </p>
        </div>

        <button
          type="button"
          className="gm-primary-btn"
          onClick={openCreateForm}
          disabled={plans.length === 0}
        >
          <i className="bi bi-plus-lg"></i>
          Add Growth Record
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="gm-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {message}
          <button type="button" onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="gm-alert danger">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="gm-stats-grid">
        {stats.map((item) => (
          <div className="gm-stat-card" key={item.title}>
            <div className={`gm-stat-icon ${item.color}`}>
              <i className={`bi ${item.icon}`}></i>
            </div>

            <div>
              <h3>{item.value}</h3>
              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* No crop plans */}
      {plans.length === 0 && (
        <div className="gm-empty-state">
          <i className="bi bi-flower2"></i>
          <h4>No crop plans available</h4>
          <p>
            First create a crop plan in Crop Planning.
            Then you can start monitoring its growth here.
          </p>

          <a href="/farmer/crop-planning" className="gm-primary-btn">
            Go to Crop Planning
          </a>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <section className="gm-form-card">
          <div className="gm-form-heading">
            <div>
              <h4>
                {editingId
                  ? "Update Growth Record"
                  : "Add Growth Record"}
              </h4>

              <p>
                Enter the latest observation of your crop.
              </p>
            </div>

            <button
              type="button"
              className="gm-close-btn"
              onClick={resetForm}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="gm-form-grid">
              <div className="gm-field">
                <label>Select Crop Plan *</label>

                <select
                  name="cropPlan"
                  value={form.cropPlan}
                  onChange={handleChange}
                  required
                  disabled={!!editingId}
                >
                  <option value="">Choose crop plan</option>

                  {plans.map((plan) => (
                    <option value={plan._id} key={plan._id}>
                      {plan.cropName} - {plan.season}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gm-field">
                <label>Observation Date *</label>

                <input
                  type="date"
                  name="observationDate"
                  value={form.observationDate}
                  onChange={handleChange}
                  max={new Date().toLocaleDateString("en-CA")}
                  required
                />
              </div>

              <div className="gm-field">
                <label>Growth Stage *</label>

                <select
                  name="growthStage"
                  value={form.growthStage}
                  onChange={handleChange}
                  required
                >
                  {stages.map((stage) => (
                    <option value={stage} key={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gm-field">
                <label>Plant Height (cm)</label>

                <input
                  type="number"
                  name="plantHeight"
                  value={form.plantHeight}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 35"
                />
              </div>

              <div className="gm-field">
                <label>Plant Health *</label>

                <select
                  name="healthStatus"
                  value={form.healthStatus}
                  onChange={handleChange}
                  required
                >
                  {healthOptions.map((option) => (
                    <option value={option} key={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gm-field">
                <label>Leaf Color</label>

                <select
                  name="leafColor"
                  value={form.leafColor}
                  onChange={handleChange}
                >
                  {leafColors.map((color) => (
                    <option value={color} key={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gm-field gm-full">
                <label>Growth Observation / Notes</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  maxLength="1000"
                  placeholder="Describe the current crop condition, leaf development, growth changes..."
                />
              </div>

              <div className="gm-field gm-full">
                <label>Recommended Action</label>

                <textarea
                  name="recommendedAction"
                  value={form.recommendedAction}
                  onChange={handleChange}
                  rows="2"
                  maxLength="500"
                  placeholder="e.g. Continue regular irrigation and monitor leaf condition..."
                />
              </div>
            </div>

            <div className="gm-form-actions">
              <button
                type="button"
                className="gm-secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="gm-primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Record"
                  : "Save Growth Record"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Growth History */}
      <section className="gm-history-section">
        <div className="gm-section-heading">
          <div>
            <h4>Crop Growth History</h4>
            <p>
              Review previous observations for your crops.
            </p>
          </div>

          <button
            type="button"
            className="gm-outline-btn"
            onClick={loadData}
          >
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="gm-filter-row">
          <div className="gm-search">
            <i className="bi bi-search"></i>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crop, stage or health..."
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Health Status</option>
            <option value="Healthy">Healthy</option>
            <option value="Needs Attention">Needs Attention</option>
            <option value="Diseased">Diseased</option>
          </select>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="gm-empty-state">
            <i className="bi bi-clipboard2-pulse"></i>

            <h4>No growth records found</h4>

            <p>
              Add your first growth observation to start
              monitoring your crops.
            </p>

            {plans.length > 0 && (
              <button
                type="button"
                className="gm-primary-btn"
                onClick={openCreateForm}
              >
                Add Growth Record
              </button>
            )}
          </div>
        ) : (
          <div className="gm-groups">
            {groupedRecords.map(([cropId, group]) => (
              <div className="gm-crop-group" key={cropId}>
                <div className="gm-crop-group-heading">
                  <div className="gm-crop-symbol">
                    <i className="bi bi-flower1"></i>
                  </div>

                  <div>
                    <h5>{group.cropName}</h5>
                    <p>
                      <i className="bi bi-geo-alt"></i>
                      {group.farmName}
                    </p>
                  </div>

                  <span className="gm-record-count">
                    {group.records.length} record(s)
                  </span>
                </div>

                <div className="gm-record-list">
                  {group.records.map((record) => (
                    <article className="gm-record-card" key={record._id}>
                      <div className="gm-record-top">
                        <span className="gm-record-date">
                          <i className="bi bi-calendar3"></i>
                          {formatDate(record.observationDate)}
                        </span>

                        <span
                          className={`gm-health-badge ${
                            record.healthStatus === "Healthy"
                              ? "healthy"
                              : record.healthStatus === "Diseased"
                              ? "diseased"
                              : "attention"
                          }`}
                        >
                          {record.healthStatus}
                        </span>
                      </div>

                      <div className="gm-record-details">
                        <div>
                          <span>Growth Stage</span>
                          <strong>{record.growthStage}</strong>
                        </div>

                        <div>
                          <span>Plant Height</span>
                          <strong>
                            {record.plantHeight
                              ? `${record.plantHeight} cm`
                              : "Not recorded"}
                          </strong>
                        </div>

                        <div>
                          <span>Leaf Color</span>
                          <strong>{record.leafColor}</strong>
                        </div>
                      </div>

                      {record.notes && (
                        <div className="gm-record-note">
                          <strong>
                            <i className="bi bi-journal-text"></i>
                            Observation
                          </strong>
                          <p>{record.notes}</p>
                        </div>
                      )}

                      {record.recommendedAction && (
                        <div className="gm-recommendation">
                          <strong>
                            <i className="bi bi-lightbulb"></i>
                            Recommended Action
                          </strong>
                          <p>{record.recommendedAction}</p>
                        </div>
                      )}

                      <div className="gm-record-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(record)}
                        >
                          <i className="bi bi-pencil-square"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(record._id)}
                        >
                          <i className="bi bi-trash3"></i>
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default GrowthMonitoring;
