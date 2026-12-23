
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./CropProblemManagement.css";

const API_URL = "http://localhost:5000/api/admin/crop-problems";
const SERVER_URL = "http://localhost:5000";

const statuses = [
  "Submitted",
  "Under Review",
  "Advice Provided",
  "Resolved"
];

const severities = ["Low", "Medium", "High", "Critical"];

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const path = image.startsWith("/") ? image : `/${image}`;
  return `${SERVER_URL}${path}`;
};

const CropProblemManagement = () => {
  const { token } = useAuth();

  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    adviceProvided: 0,
    resolved: 0,
    critical: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editStatus, setEditStatus] = useState("Submitted");
  const [adminResponse, setAdminResponse] = useState("");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (severityFilter) params.severity = severityFilter;

      const response = await axios.get(API_URL, {
        headers,
        params
      });

      setReports(response.data.reports || []);

      setSummary(
        response.data.summary || {
          total: 0,
          submitted: 0,
          underReview: 0,
          adviceProvided: 0,
          resolved: 0,
          critical: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load crop problem reports."
      );
    } finally {
      setLoading(false);
    }
  }, [headers, search, statusFilter, severityFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const openReport = async (id) => {
    try {
      setDetailLoading(true);
      setSelectedReport(null);
      setError("");
      setSuccess("");

      const response = await axios.get(`${API_URL}/${id}`, {
        headers
      });

      const report = response.data.report;

      setSelectedReport(report);
      setEditStatus(report.status || "Submitted");
      setAdminResponse(report.adminResponse || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load report details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedReport(null);
    setDetailLoading(false);
    setAdminResponse("");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!selectedReport) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await axios.patch(
        `${API_URL}/${selectedReport._id}`,
        {
          status: editStatus,
          adminResponse: adminResponse.trim()
        },
        { headers }
      );

      setSelectedReport(response.data.report);
      setEditStatus(response.data.report.status);
      setAdminResponse(response.data.report.adminResponse || "");

      setSuccess("Report response and status updated successfully.");

      await fetchReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update crop problem report."
      );
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setSeverityFilter("");
  };

  const getSeverityClass = (severity) =>
    (severity || "low").toLowerCase();

  const getStatusClass = (status) => {
    if (status === "Under Review") return "under-review";
    if (status === "Advice Provided") return "advice-provided";
    if (status === "Resolved") return "resolved";
    return "submitted";
  };

  return (
    <div className="admin-crop-problem-page">

      {/* Header */}
      <div className="admin-problem-header">
        <div>
          <span className="admin-problem-eyebrow">
            FARMER SUPPORT MANAGEMENT
          </span>

          <h1>Crop Problem Reports</h1>

          <p>
            Review farmer complaints, inspect crop images and provide solutions.
          </p>
        </div>

        <button
          className="admin-problem-refresh-btn"
          onClick={fetchReports}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="admin-problem-alert error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
          <button onClick={() => setError("")} aria-label="Close">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {success && (
        <div className="admin-problem-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {success}
          <button onClick={() => setSuccess("")} aria-label="Close">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="admin-problem-stats">

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon total">
            <i className="bi bi-file-earmark-text-fill"></i>
          </div>
          <div>
            <span>Total Reports</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon submitted">
            <i className="bi bi-inbox-fill"></i>
          </div>
          <div>
            <span>Submitted</span>
            <strong>{summary.submitted}</strong>
          </div>
        </div>

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon review">
            <i className="bi bi-search"></i>
          </div>
          <div>
            <span>Under Review</span>
            <strong>{summary.underReview}</strong>
          </div>
        </div>

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon advice">
            <i className="bi bi-chat-left-text-fill"></i>
          </div>
          <div>
            <span>Advice Provided</span>
            <strong>{summary.adviceProvided}</strong>
          </div>
        </div>

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon resolved">
            <i className="bi bi-check-circle-fill"></i>
          </div>
          <div>
            <span>Resolved</span>
            <strong>{summary.resolved}</strong>
          </div>
        </div>

        <div className="admin-problem-stat-card">
          <div className="admin-problem-stat-icon critical">
            <i className="bi bi-exclamation-triangle-fill"></i>
          </div>
          <div>
            <span>Critical Reports</span>
            <strong>{summary.critical}</strong>
          </div>
        </div>

      </div>

      {/* Reports Table */}
      <section className="admin-problem-content">

        <div className="admin-problem-content-heading">
          <div>
            <h2>All Crop Problem Reports</h2>
            <p>Review issues reported by registered farmers.</p>
          </div>

          <span className="admin-problem-count">
            {reports.length} records
          </span>
        </div>

        {/* Filters */}
        <div className="admin-problem-filters">

          <div className="admin-problem-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search farmer, crop or problem..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
          >
            <option value="">All Severities</option>
            {severities.map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </select>

          <button
            className="admin-problem-clear-btn"
            onClick={clearFilters}
            type="button"
          >
            <i className="bi bi-x-circle"></i>
            Clear Filters
          </button>

        </div>

        {/* Table */}
        {loading ? (
          <div className="admin-problem-empty">
            <div className="spinner-border text-success"></div>
            <p>Loading crop problem reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="admin-problem-empty">
            <i className="bi bi-clipboard-x"></i>
            <h3>No crop problem reports found</h3>
            <p>Try changing your filters or search terms.</p>
          </div>
        ) : (
          <div className="admin-problem-table-wrapper">
            <table className="admin-problem-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Crop</th>
                  <th>Problem Type</th>
                  <th>Severity</th>
                  <th>Reported Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report._id}>
                    <td>
                      <strong>
                        {report.farmer?.name || "Farmer unavailable"}
                      </strong>
                      <small>{report.farmer?.email || "—"}</small>
                    </td>

                    <td>
                      <strong>{report.cropName || "—"}</strong>
                      <small>
                        {report.affectedArea
                          ? `${report.affectedArea} ${report.areaUnit || ""}`
                          : "Area not specified"}
                      </small>
                    </td>

                    <td>{report.problemType || "—"}</td>

                    <td>
                      <span className={`admin-problem-severity ${getSeverityClass(report.severity)}`}>
                        {report.severity || "—"}
                      </span>
                    </td>

                    <td>{formatDate(report.createdAt)}</td>

                    <td>
                      <span className={`admin-problem-status ${getStatusClass(report.status)}`}>
                        {report.status || "Submitted"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-problem-view-btn"
                        onClick={() => openReport(report._id)}
                      >
                        <i className="bi bi-eye-fill"></i>
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* Report Details Modal */}
      {(selectedReport || detailLoading) && (
        <div
          className="admin-problem-modal-backdrop"
          onClick={closeModal}
        >
          <div
            className="admin-problem-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-problem-modal-header">
              <div>
                <span>CROP PROBLEM REPORT</span>
                <h2>{selectedReport?.cropName || "Report Details"}</h2>
              </div>

              <button onClick={closeModal} aria-label="Close">
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {detailLoading ? (
              <div className="admin-problem-empty">
                <div className="spinner-border text-success"></div>
                <p>Loading report details...</p>
              </div>
            ) : selectedReport && (
              <div className="admin-problem-modal-body">

                {/* Farmer information */}
                <div className="admin-problem-farmer-card">
                  <div className="admin-problem-farmer-icon">
                    <i className="bi bi-person-fill"></i>
                  </div>

                  <div>
                    <strong>
                      {selectedReport.farmer?.name || "Farmer unavailable"}
                    </strong>
                    <span>{selectedReport.farmer?.email || "—"}</span>
                    <span>{selectedReport.farmer?.phone || "—"}</span>
                  </div>
                </div>

                {/* Report details */}
                <div className="admin-problem-detail-grid">

                  <div>
                    <span>Crop Name</span>
                    <strong>{selectedReport.cropName || "—"}</strong>
                  </div>

                  <div>
                    <span>Problem Type</span>
                    <strong>{selectedReport.problemType || "—"}</strong>
                  </div>

                  <div>
                    <span>Severity</span>
                    <strong>{selectedReport.severity || "—"}</strong>
                  </div>

                  <div>
                    <span>Reported Date</span>
                    <strong>{formatDate(selectedReport.createdAt)}</strong>
                  </div>

                  <div>
                    <span>Affected Area</span>
                    <strong>
                      {selectedReport.affectedArea
                        ? `${selectedReport.affectedArea} ${selectedReport.areaUnit || ""}`
                        : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{selectedReport.location || "—"}</strong>
                  </div>

                </div>

                {/* Symptoms */}
                <div className="admin-problem-detail-text">
                  <h3>Symptoms</h3>
                  <p>{selectedReport.symptoms || "No symptoms provided."}</p>
                </div>

                {/* Description */}
                <div className="admin-problem-detail-text">
                  <h3>Problem Description</h3>
                  <p>
                    {selectedReport.description || "No description provided."}
                  </p>
                </div>

                {/* Uploaded Image */}
                {selectedReport.image && (
                  <div className="admin-problem-image-section">
                    <h3>Uploaded Crop Image</h3>
                    <a
                      href={getImageUrl(selectedReport.image)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={getImageUrl(selectedReport.image)}
                        alt="Farmer reported crop problem"
                      />
                    </a>
                  </div>
                )}

                {/* Admin response form */}
                <form
                  className="admin-problem-response-form"
                  onSubmit={handleUpdate}
                >
                  <h3>
                    <i className="bi bi-chat-square-text-fill"></i>
                    Admin Review & Response
                  </h3>

                  <div className="admin-problem-field">
                    <label>Update Report Status</label>

                    <select
                      value={editStatus}
                      onChange={(event) => setEditStatus(event.target.value)}
                      required
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-problem-field">
                    <label>Advice / Response to Farmer</label>

                    <textarea
                      value={adminResponse}
                      onChange={(event) => setAdminResponse(event.target.value)}
                      rows="4"
                      maxLength="2000"
                      placeholder="Write advice, treatment suggestions or instructions for the farmer..."
                    />

                    <small>{adminResponse.length}/2000 characters</small>
                  </div>

                  {selectedReport.reviewedBy && (
                    <p className="admin-problem-last-review">
                      Last reviewed by:{" "}
                      <strong>{selectedReport.reviewedBy.name}</strong>
                      {selectedReport.reviewedAt
                        ? ` on ${formatDate(selectedReport.reviewedAt)}`
                        : ""}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="admin-problem-save-btn"
                    disabled={saving}
                  >
                    <i className="bi bi-send-fill"></i>
                    {saving ? "Saving Response..." : "Save & Send Response"}
                  </button>
                </form>

              </div>
            )}

            <div className="admin-problem-modal-footer">
              <button onClick={closeModal}>Close</button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default CropProblemManagement;
