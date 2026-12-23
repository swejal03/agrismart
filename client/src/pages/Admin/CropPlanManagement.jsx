
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./CropPlanManagement.css";

const API_URL = "http://localhost:5000/api/admin/crop-plans";

const statusOptions = [
  "Planned",
  "Planted",
  "Growing",
  "Harvested",
  "Cancelled"
];

const formatDate = (date) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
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

const CropPlanManagement = () => {
  const { token } = useAuth();

  const [plans, setPlans] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, { headers });

      if (response.data.success) {
        setPlans(response.data.plans || []);
        setSummary(response.data.summary || {});
      } else {
        setError(response.data.message || "Unable to load crop plans.");
      }
    } catch (err) {
      console.error("Admin crop plans error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load crop plans. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchPlans();
    }
  }, [token]);

  const filteredPlans = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return plans.filter((plan) => {
      const farmerName = plan.farmer?.name || "";
      const farmerEmail = plan.farmer?.email || "";

      const matchesSearch =
        !searchText ||
        plan.cropName?.toLowerCase().includes(searchText) ||
        farmerName.toLowerCase().includes(searchText) ||
        farmerEmail.toLowerCase().includes(searchText) ||
        plan.season?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || plan.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [plans, search, statusFilter]);

  const updateStatus = async (planId, newStatus) => {
    try {
      setUpdatingId(planId);
      setError("");

      const response = await axios.patch(
        `${API_URL}/${planId}/status`,
        { status: newStatus },
        { headers }
      );

      if (response.data.success) {
        const updatedPlan = response.data.plan;

        setPlans((previous) =>
          previous.map((plan) =>
            plan._id === planId ? updatedPlan : plan
          )
        );

        setSelectedPlan((previous) =>
          previous?._id === planId ? updatedPlan : previous
        );

        await fetchSummaryOnly();
      }
    } catch (err) {
      console.error("Update crop plan status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update crop plan status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const fetchSummaryOnly = async () => {
    try {
      const response = await axios.get(API_URL, { headers });

      if (response.data.success) {
        setSummary(response.data.summary || {});
      }
    } catch (err) {
      console.error("Summary refresh error:", err);
    }
  };

  const getStatusClass = (status) => {
    return `plan-status status-${(status || "planned")
      .toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  const completedPercentage = summary.totalTasks
    ? Math.round(
        (summary.completedTasks / summary.totalTasks) * 100
      )
    : 0;

  return (
    <div className="admin-crop-plans-page">
      <header className="acp-header">
        <div>
          <Link to="/admin/dashboard" className="acp-back-link">
            <i className="bi bi-arrow-left"></i> Back to Dashboard
          </Link>

          <p className="acp-eyebrow">FARMER ACTIVITY MANAGEMENT</p>
          <h1>Crop Planning Management</h1>
          <p className="acp-subtitle">
            Monitor crop plans, farming schedules and task progress
            submitted by farmers.
          </p>
        </div>

        <button
          type="button"
          className="acp-refresh-btn"
          onClick={fetchPlans}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </header>

      {error && (
        <div className="acp-error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      <section className="acp-stats-grid">
        <div className="acp-stat-card">
          <div className="acp-stat-icon icon-total">
            <i className="bi bi-calendar2-week"></i>
          </div>
          <div>
            <p>Total Crop Plans</p>
            <h2>{summary.totalPlans ?? 0}</h2>
          </div>
        </div>

        <div className="acp-stat-card">
          <div className="acp-stat-icon icon-planned">
            <i className="bi bi-clipboard-check"></i>
          </div>
          <div>
            <p>Planned</p>
            <h2>{summary.planned ?? 0}</h2>
          </div>
        </div>

        <div className="acp-stat-card">
          <div className="acp-stat-icon icon-growing">
            <i className="bi bi-flower1"></i>
          </div>
          <div>
            <p>Growing</p>
            <h2>{summary.growing ?? 0}</h2>
          </div>
        </div>

        <div className="acp-stat-card">
          <div className="acp-stat-icon icon-harvested">
            <i className="bi bi-basket2"></i>
          </div>
          <div>
            <p>Harvested</p>
            <h2>{summary.harvested ?? 0}</h2>
          </div>
        </div>
      </section>

      <section className="acp-task-overview">
        <div className="acp-task-overview-top">
          <div>
            <h3>Farmer Task Completion</h3>
            <p>
              {summary.completedTasks ?? 0} completed out of{" "}
              {summary.totalTasks ?? 0} total tasks
            </p>
          </div>

          <strong>{completedPercentage}%</strong>
        </div>

        <div className="acp-progress-track">
          <div
            className="acp-progress-fill"
            style={{ width: `${completedPercentage}%` }}
          ></div>
        </div>
      </section>

      <section className="acp-content-card">
        <div className="acp-section-heading">
          <div>
            <h2>All Farmer Crop Plans</h2>
            <p>
              View crop schedules and monitor their current progress.
            </p>
          </div>

          <span className="acp-record-count">
            {filteredPlans.length} Records
          </span>
        </div>

        <div className="acp-filters">
          <div className="acp-search-box">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search crop, farmer or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="acp-loading">
            <div className="acp-spinner"></div>
            <p>Loading farmer crop plans...</p>
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="acp-empty">
            <i className="bi bi-calendar-x"></i>
            <h3>No Crop Plans Found</h3>
            <p>
              No crop plans match your search or filter.
            </p>
          </div>
        ) : (
          <div className="acp-table-wrapper">
            <table className="acp-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Crop Details</th>
                  <th>Farm Area</th>
                  <th>Sowing Date</th>
                  <th>Harvest Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPlans.map((plan) => (
                  <tr key={plan._id}>
                    <td>
                      <div className="acp-farmer-cell">
                        <div className="acp-avatar">
                          {(plan.farmer?.name || "F")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>
                            {plan.farmer?.name || "Unknown Farmer"}
                          </strong>
                          <small>
                            {plan.farmer?.email || "No email available"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong className="acp-crop-name">
                        {plan.cropName}
                      </strong>
                      <small className="acp-secondary-text">
                        {plan.season}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {plan.area} {plan.landUnit}
                      </strong>
                      <small className="acp-secondary-text">
                        {getFarmName(plan.farm)}
                      </small>
                    </td>

                    <td>{formatDate(plan.sowingDate)}</td>
                    <td>{formatDate(plan.expectedHarvestDate)}</td>

                    <td>
                      <span className={getStatusClass(plan.status)}>
                        {plan.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="acp-view-btn"
                        onClick={() => setSelectedPlan(plan)}
                      >
                        <i className="bi bi-eye"></i> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedPlan && (
        <div
          className="acp-modal-overlay"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="acp-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="acp-modal-header">
              <div>
                <p> CROP PLAN DETAILS </p>
                <h2>{selectedPlan.cropName}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="acp-close-btn"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="acp-modal-body">
              <div className="acp-detail-grid">
                <div>
                  <span>Farmer</span>
                  <strong>
                    {selectedPlan.farmer?.name || "Unknown Farmer"}
                  </strong>
                </div>

                <div>
                  <span>Farmer Email</span>
                  <strong>
                    {selectedPlan.farmer?.email || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Farm</span>
                  <strong>{getFarmName(selectedPlan.farm)}</strong>
                </div>

                <div>
                  <span>Season</span>
                  <strong>{selectedPlan.season}</strong>
                </div>

                <div>
                  <span>Land Area</span>
                  <strong>
                    {selectedPlan.area} {selectedPlan.landUnit}
                  </strong>
                </div>

                <div>
                  <span>Sowing Date</span>
                  <strong>{formatDate(selectedPlan.sowingDate)}</strong>
                </div>

                <div>
                  <span>Expected Harvest</span>
                  <strong>
                    {formatDate(selectedPlan.expectedHarvestDate)}
                  </strong>
                </div>

                <div>
                  <span>Created On</span>
                  <strong>{formatDate(selectedPlan.createdAt)}</strong>
                </div>
              </div>

              <div className="acp-status-editor">
                <label htmlFor="admin-plan-status">
                  Update Crop Plan Status
                </label>

                <select
                  id="admin-plan-status"
                  value={selectedPlan.status}
                  disabled={updatingId === selectedPlan._id}
                  onChange={(e) =>
                    updateStatus(selectedPlan._id, e.target.value)
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === selectedPlan._id && (
                  <small>Updating status...</small>
                )}
              </div>

              <div className="acp-notes">
                <h3>Farmer Notes</h3>
                <p>
                  {selectedPlan.notes || "No additional notes provided."}
                </p>
              </div>

              <div className="acp-tasks-section">
                <div className="acp-tasks-heading">
                  <h3>Crop Tasks</h3>
                  <span>
                    {selectedPlan.tasks?.filter(
                      (task) => task.status === "Completed"
                    ).length || 0}{" "}
                    / {selectedPlan.tasks?.length || 0} Completed
                  </span>
                </div>

                {!selectedPlan.tasks?.length ? (
                  <p className="acp-no-tasks">
                    No tasks have been added to this crop plan.
                  </p>
                ) : (
                  <div className="acp-task-list">
                    {selectedPlan.tasks.map((task) => (
                      <div className="acp-task-item" key={task._id}>
                        <div className="acp-task-icon">
                          <i
                            className={
                              task.status === "Completed"
                                ? "bi bi-check-circle-fill"
                                : "bi bi-clock-history"
                            }
                          ></i>
                        </div>

                        <div className="acp-task-info">
                          <strong>{task.title}</strong>
                          <p>
                            {task.category} · Due{" "}
                            {formatDate(task.dueDate)}
                          </p>
                          {task.description && (
                            <small>{task.description}</small>
                          )}
                        </div>

                        <span
                          className={
                            task.status === "Completed"
                              ? "acp-task-completed"
                              : "acp-task-pending"
                          }
                        >
                          {task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropPlanManagement;
