
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./GrowthMonitoringManagement.css";

const API_URL = "http://localhost:5000/api/admin/growth-monitoring";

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

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const GrowthMonitoringManagement = () => {
  const { token } = useAuth();

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [healthFilter, setHealthFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, { headers });

      if (response.data.success) {
        setRecords(response.data.records || []);
        setSummary(response.data.summary || {});
      } else {
        setError(
          response.data.message || "Unable to load growth records."
        );
      }
    } catch (err) {
      console.error("Growth monitoring fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load growth records. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchRecords();
  }, [token]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((record) => {
      const farmerName = record.farmer?.name || "";
      const farmerEmail = record.farmer?.email || "";
      const cropName = record.cropPlan?.cropName || "";

      const matchesSearch =
        !term ||
        farmerName.toLowerCase().includes(term) ||
        farmerEmail.toLowerCase().includes(term) ||
        cropName.toLowerCase().includes(term) ||
        (record.growthStage || "").toLowerCase().includes(term) ||
        (record.healthStatus || "").toLowerCase().includes(term);

      const matchesHealth =
        healthFilter === "All" ||
        record.healthStatus === healthFilter;

      const matchesStage =
        stageFilter === "All" ||
        record.growthStage === stageFilter;

      return matchesSearch && matchesHealth && matchesStage;
    });
  }, [records, search, healthFilter, stageFilter]);

  const getHealthClass = (status) => {
    if (status === "Healthy") return "gmm-health-healthy";
    if (status === "Diseased") return "gmm-health-diseased";
    return "gmm-health-attention";
  };

  const getStageIcon = (stage) => {
    const icons = {
      Germination: "bi-moisture",
      Seedling: "bi-flower1",
      Vegetative: "bi-tree",
      Flowering: "bi-flower2",
      Fruiting: "bi-apple",
      Maturity: "bi-brightness-high",
      "Harvest-ready": "bi-basket2"
    };

    return icons[stage] || "bi-flower1";
  };

  const getFarmName = (farm) => {
    if (!farm) return "Farm details unavailable";

    return (
      farm.name ||
      farm.farmName ||
      farm.farmLocation ||
      farm.location ||
      "Farm details available"
    );
  };

  return (
    <div className="gmm-page">
      <header className="gmm-header">
        <div>
          <Link to="/admin/dashboard" className="gmm-back-link">
            <i className="bi bi-arrow-left"></i>
            Back to Dashboard
          </Link>

          <p className="gmm-eyebrow">FARMER ACTIVITY MANAGEMENT</p>
          <h1>Growth Monitoring</h1>
          <p className="gmm-subtitle">
            Monitor crop development, plant health and growth
            observations submitted by farmers.
          </p>
        </div>

        <button
          type="button"
          className="gmm-refresh-btn"
          onClick={fetchRecords}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </header>

      {error && (
        <div className="gmm-error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      <section className="gmm-stats-grid">
        <div className="gmm-stat-card">
          <div className="gmm-stat-icon gmm-total-icon">
            <i className="bi bi-clipboard-data"></i>
          </div>
          <div>
            <p>Total Observations</p>
            <h2>{summary.totalRecords ?? 0}</h2>
          </div>
        </div>

        <div className="gmm-stat-card">
          <div className="gmm-stat-icon gmm-healthy-icon">
            <i className="bi bi-heart-pulse"></i>
          </div>
          <div>
            <p>Healthy Crops</p>
            <h2>{summary.healthy ?? 0}</h2>
          </div>
        </div>

        <div className="gmm-stat-card">
          <div className="gmm-stat-icon gmm-attention-icon">
            <i className="bi bi-exclamation-triangle"></i>
          </div>
          <div>
            <p>Needs Attention</p>
            <h2>{summary.needsAttention ?? 0}</h2>
          </div>
        </div>

        <div className="gmm-stat-card">
          <div className="gmm-stat-icon gmm-diseased-icon">
            <i className="bi bi-bug"></i>
          </div>
          <div>
            <p>Disease Reports</p>
            <h2>{summary.diseased ?? 0}</h2>
          </div>
        </div>
      </section>

      <section className="gmm-stage-card">
        <div className="gmm-section-title">
          <div>
            <h2>Crop Growth Stage Overview</h2>
            <p>Distribution of recorded crop growth stages.</p>
          </div>
          <i className="bi bi-bar-chart-line"></i>
        </div>

        <div className="gmm-stage-grid">
          {stages.map((stage) => (
            <div className="gmm-stage-item" key={stage}>
              <div className="gmm-stage-icon">
                <i className={`bi ${getStageIcon(stage)}`}></i>
              </div>
              <div>
                <span>{stage}</span>
                <strong>
                  {summary.growthStages?.[stage] ?? 0}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="gmm-records-card">
        <div className="gmm-records-heading">
          <div>
            <h2>Farmer Growth Records</h2>
            <p>
              Review plant observations and crop health information.
            </p>
          </div>

          <span className="gmm-count">
            {filteredRecords.length} Records
          </span>
        </div>

        <div className="gmm-filters">
          <div className="gmm-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search farmer, crop or growth stage..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
          >
            <option value="All">All Health Status</option>
            {healthOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
          >
            <option value="All">All Growth Stages</option>
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="gmm-loading">
            <div className="gmm-spinner"></div>
            <p>Loading growth records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="gmm-empty">
            <i className="bi bi-flower1"></i>
            <h3>No Growth Records Found</h3>
            <p>
              No records match your selected filters.
            </p>
          </div>
        ) : (
          <div className="gmm-table-wrapper">
            <table className="gmm-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Crop</th>
                  <th>Growth Stage</th>
                  <th>Plant Height</th>
                  <th>Health</th>
                  <th>Observation Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <div className="gmm-farmer-cell">
                        <div className="gmm-avatar">
                          {(record.farmer?.name || "F")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>
                            {record.farmer?.name || "Unknown Farmer"}
                          </strong>
                          <small>
                            {record.farmer?.email || "No email"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong className="gmm-crop-name">
                        {record.cropPlan?.cropName || "Crop plan unavailable"}
                      </strong>
                      <small className="gmm-muted">
                        {record.cropPlan?.season || "Season unavailable"}
                      </small>
                    </td>

                    <td>
                      <span className="gmm-stage-badge">
                        {record.growthStage}
                      </span>
                    </td>

                    <td>
                      {record.plantHeight !== undefined &&
                      record.plantHeight !== null
                        ? `${record.plantHeight} cm`
                        : "Not recorded"}
                    </td>

                    <td>
                      <span className={`gmm-health-badge ${getHealthClass(record.healthStatus)}`}>
                        {record.healthStatus}
                      </span>
                    </td>

                    <td>{formatDate(record.observationDate)}</td>

                    <td>
                      <button
                        type="button"
                        className="gmm-view-btn"
                        onClick={() => setSelectedRecord(record)}
                      >
                        <i className="bi bi-eye"></i>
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

      {selectedRecord && (
        <div
          className="gmm-modal-overlay"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="gmm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gmm-modal-header">
              <div>
                <p>GROWTH OBSERVATION DETAILS</p>
                <h2>
                  {selectedRecord.cropPlan?.cropName ||
                    "Crop Observation"}
                </h2>
              </div>

              <button
                type="button"
                className="gmm-close-btn"
                onClick={() => setSelectedRecord(null)}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="gmm-modal-body">
              <div className="gmm-detail-grid">
                <div>
                  <span>Farmer Name</span>
                  <strong>
                    {selectedRecord.farmer?.name || "Unknown Farmer"}
                  </strong>
                </div>

                <div>
                  <span>Farmer Email</span>
                  <strong>
                    {selectedRecord.farmer?.email || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Crop</span>
                  <strong>
                    {selectedRecord.cropPlan?.cropName || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Farm</span>
                  <strong>
                    {getFarmName(selectedRecord.cropPlan?.farm)}
                  </strong>
                </div>

                <div>
                  <span>Season</span>
                  <strong>
                    {selectedRecord.cropPlan?.season || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Growth Stage</span>
                  <strong>{selectedRecord.growthStage}</strong>
                </div>

                <div>
                  <span>Observation Date</span>
                  <strong>
                    {formatDate(selectedRecord.observationDate)}
                  </strong>
                </div>

                <div>
                  <span>Plant Height</span>
                  <strong>
                    {selectedRecord.plantHeight ?? "Not recorded"}
                    {selectedRecord.plantHeight != null ? " cm" : ""}
                  </strong>
                </div>

                <div>
                  <span>Health Status</span>
                  <strong>{selectedRecord.healthStatus}</strong>
                </div>

                <div>
                  <span>Leaf Colour</span>
                  <strong>
                    {selectedRecord.leafColor || "Not recorded"}
                  </strong>
                </div>
              </div>

              <div className="gmm-detail-section">
                <h3>Farmer Observation / Notes</h3>
                <p>
                  {selectedRecord.notes ||
                    "No observation notes provided."}
                </p>
              </div>

              <div className="gmm-detail-section gmm-recommendation">
                <h3>
                  <i className="bi bi-lightbulb"></i>
                  Recommended Action
                </h3>
                <p>
                  {selectedRecord.recommendedAction ||
                    "No recommended action recorded."}
                </p>
              </div>

              <div className="gmm-modal-footer">
                <span>
                  Record created: {formatDate(selectedRecord.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrowthMonitoringManagement;
