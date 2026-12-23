
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./ReportCropProblem.css";

const API_URL = "http://localhost:5000/api/crop-problems";
const SERVER_URL = "http://localhost:5000";

const problemTypes = [
  "Pest Attack",
  "Leaf Disease",
  "Root Disease",
  "Yellowing Leaves",
  "Poor Growth",
  "Water Problem",
  "Nutrient Deficiency",
  "Weed Problem",
  "Weather Damage",
  "Other"
];

const severityOptions = ["Low", "Medium", "High", "Critical"];

const initialForm = {
  cropName: "",
  problemType: "Leaf Disease",
  severity: "Medium",
  affectedArea: "0",
  areaUnit: "Acre",
  symptoms: "",
  description: "",
  location: ""
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const imageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${SERVER_URL}${image}`;
};

const statusClass = (status) => {
  const classes = {
    Submitted: "submitted",
    "Under Review": "review",
    "Advice Provided": "advice",
    Resolved: "resolved"
  };

  return classes[status] || "submitted";
};

const severityClass = (severity) => {
  const classes = {
    Low: "low",
    Medium: "medium",
    High: "high",
    Critical: "critical"
  };

  return classes[severity] || "medium";
};

const ReportCropProblem = () => {
  const { token } = useAuth();

  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    adviceProvided: 0,
    resolved: 0
  });

  const [form, setForm] = useState(initialForm);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImage, setExistingImage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  const loadReports = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await axios.get(
        `${API_URL}/my`,
        authConfig
      );

      setReports(response.data.reports || []);
      setSummary(
        response.data.summary || {
          total: 0,
          submitted: 0,
          underReview: 0,
          adviceProvided: 0,
          resolved: 0
        }
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load crop problem reports."
      );
    } finally {
      setLoading(false);
    }
  }, [token, authConfig]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const resetForm = () => {
    setForm(initialForm);
    setSelectedImage(null);
    setImagePreview("");
    setExistingImage("");
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    clearMessages();
    resetForm();
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (report) => {
    if (report.status !== "Submitted") {
      setErrorMessage("Only submitted reports can be edited.");
      return;
    }

    clearMessages();

    setEditingId(report._id);
    setForm({
      cropName: report.cropName || "",
      problemType: report.problemType || "Other",
      severity: report.severity || "Medium",
      affectedArea: String(report.affectedArea ?? 0),
      areaUnit: report.areaUnit || "Acre",
      symptoms: report.symptoms || "",
      description: report.description || "",
      location: report.location || ""
    });

    setExistingImage(report.image || "");
    setImagePreview(report.image ? imageUrl(report.image) : "");
    setSelectedImage(null);
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Only JPG, PNG and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    clearMessages();

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview("");
    setExistingImage("");

    const input = document.getElementById("cropProblemImage");

    if (input) input.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearMessages();

    if (form.cropName.trim().length < 2) {
      setErrorMessage("Please enter a valid crop name.");
      return;
    }

    if (form.description.trim().length < 10) {
      setErrorMessage("Please describe the problem in at least 10 characters.");
      return;
    }

    const area = Number(form.affectedArea);

    if (!Number.isFinite(area) || area < 0) {
      setErrorMessage("Please enter a valid affected area.");
      return;
    }

    const payload = new FormData();

    payload.append("cropName", form.cropName.trim());
    payload.append("problemType", form.problemType);
    payload.append("severity", form.severity);
    payload.append("affectedArea", String(area));
    payload.append("areaUnit", form.areaUnit);
    payload.append("symptoms", form.symptoms.trim());
    payload.append("description", form.description.trim());
    payload.append("location", form.location.trim());

    if (selectedImage) {
      payload.append("image", selectedImage);
    }

    try {
      setSaving(true);

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          config
        );

        setSuccessMessage("Crop problem report updated successfully.");
      } else {
        await axios.post(API_URL, payload, config);

        setSuccessMessage("Crop problem reported successfully.");
      }

      resetForm();
      await loadReports();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to submit crop problem report."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop problem report?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      clearMessages();

      await axios.delete(`${API_URL}/${id}`, authConfig);

      setSuccessMessage("Crop problem report deleted successfully.");
      await loadReports();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to delete report."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const query = search.toLowerCase();

      const matchesSearch =
        report.cropName?.toLowerCase().includes(query) ||
        report.problemType?.toLowerCase().includes(query) ||
        report.description?.toLowerCase().includes(query) ||
        report.location?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || report.status === statusFilter;

      const matchesSeverity =
        severityFilter === "All" ||
        report.severity === severityFilter;

      return matchesSearch && matchesStatus && matchesSeverity;
    });
  }, [reports, search, statusFilter, severityFilter]);

  if (loading) {
    return (
      <div className="crop-problem-loading">
        <div className="spinner-border text-success" role="status" />
        <p>Loading crop problem reports...</p>
      </div>
    );
  }

  return (
    <div className="crop-problem-page">
      <div className="crop-problem-header">
        <div>
          <span className="crop-problem-eyebrow">
            FARM HEALTH SUPPORT
          </span>
          <h1>Report Crop Problem</h1>
          <p>
            Report crop diseases, pest attacks and field problems
            to receive assistance from the administrator.
          </p>
        </div>

        <button
          type="button"
          className="crop-problem-primary-btn"
          onClick={openAddForm}
        >
          <i className="bi bi-plus-lg" />
          Report a Problem
        </button>
      </div>

      {successMessage && (
        <div className="crop-problem-alert success">
          <i className="bi bi-check-circle-fill" />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="crop-problem-alert error">
          <i className="bi bi-exclamation-circle-fill" />
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            aria-label="Close"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      <div className="crop-problem-stats">
        <div className="crop-problem-stat-card">
          <div className="crop-problem-stat-icon total">
            <i className="bi bi-file-earmark-text" />
          </div>
          <div>
            <span>Total Reports</span>
            <h3>{summary.total}</h3>
          </div>
        </div>

        <div className="crop-problem-stat-card">
          <div className="crop-problem-stat-icon submitted">
            <i className="bi bi-send" />
          </div>
          <div>
            <span>Submitted</span>
            <h3>{summary.submitted}</h3>
          </div>
        </div>

        <div className="crop-problem-stat-card">
          <div className="crop-problem-stat-icon review">
            <i className="bi bi-search" />
          </div>
          <div>
            <span>Under Review</span>
            <h3>{summary.underReview}</h3>
          </div>
        </div>

        <div className="crop-problem-stat-card">
          <div className="crop-problem-stat-icon resolved">
            <i className="bi bi-check-circle" />
          </div>
          <div>
            <span>Resolved</span>
            <h3>{summary.resolved}</h3>
          </div>
        </div>
      </div>

      {showForm && (
        <section className="crop-problem-form-card">
          <div className="crop-problem-form-heading">
            <div>
              <span className="crop-problem-eyebrow">
                CROP HEALTH REPORT
              </span>
              <h2>{editingId ? "Edit Crop Problem" : "Submit Crop Problem"}</h2>
              <p>
                Provide accurate details so the admin can understand
                the issue.
              </p>
            </div>

            <button
              type="button"
              className="crop-problem-close-btn"
              onClick={resetForm}
              aria-label="Close form"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Crop Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="cropName"
                  value={form.cropName}
                  onChange={handleChange}
                  placeholder="e.g. Wheat, Tomato, Sugarcane"
                  minLength={2}
                  maxLength={80}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Problem Type *</label>
                <select
                  className="form-select"
                  name="problemType"
                  value={form.problemType}
                  onChange={handleChange}
                  required
                >
                  {problemTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Severity *</label>
                <select
                  className="form-select"
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                  required
                >
                  {severityOptions.map((severity) => (
                    <option key={severity} value={severity}>
                      {severity}
                    </option>
                  ))}
                </select>
                <small className="crop-problem-hint">
                  Select how seriously the crop is affected.
                </small>
              </div>

              <div className="col-md-6">
                <label className="form-label">Affected Area</label>
                <div className="crop-problem-area-input">
                  <input
                    type="number"
                    className="form-control"
                    name="affectedArea"
                    value={form.affectedArea}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="e.g. 0.5"
                  />

                  <select
                    className="form-select"
                    name="areaUnit"
                    value={form.areaUnit}
                    onChange={handleChange}
                  >
                    <option value="Acre">Acre</option>
                    <option value="Hectare">Hectare</option>
                    <option value="Guntha">Guntha</option>
                  </select>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label">Farm Location</label>
                <input
                  type="text"
                  className="form-control"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="e.g. North field, Plot 2"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Visible Symptoms</label>
                <input
                  type="text"
                  className="form-control"
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  maxLength={1000}
                  placeholder="e.g. Yellow spots, holes in leaves"
                />
              </div>

              <div className="col-12">
                <label className="form-label">Problem Description *</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  minLength={10}
                  maxLength={2000}
                  placeholder="Explain when the problem started, which plants are affected and what you have observed..."
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">
                  Upload Crop Photograph
                </label>

                <div className="crop-problem-upload-area">
                  <input
                    type="file"
                    id="cropProblemImage"
                    className="form-control"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />

                  <small className="crop-problem-hint">
                    Optional. JPG, PNG or WebP. Maximum file size: 5 MB.
                  </small>

                  {imagePreview && (
                    <div className="crop-problem-image-preview">
                      <img
                        src={imagePreview}
                        alt="Crop problem preview"
                      />

                      <button
                        type="button"
                        onClick={removeImage}
                        title="Remove image"
                      >
                        <i className="bi bi-trash3" />
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="crop-problem-form-actions">
              <button
                type="button"
                className="crop-problem-cancel-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="crop-problem-primary-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send" />
                    {editingId ? "Update Report" : "Submit Report"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="crop-problem-reports">
        <div className="crop-problem-reports-heading">
          <div>
            <h2>My Crop Problem Reports</h2>
            <p>Track the reports you have submitted.</p>
          </div>

          <span>{filteredReports.length} reports</span>
        </div>

        <div className="crop-problem-filters">
          <div className="crop-problem-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search crop or problem..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Advice Provided">Advice Provided</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            className="form-select"
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
          >
            <option value="All">All Severities</option>
            {severityOptions.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>
        </div>

        {filteredReports.length === 0 ? (
          <div className="crop-problem-empty">
            <div className="crop-problem-empty-icon">
              <i className="bi bi-clipboard2-pulse" />
            </div>
            <h3>No crop problem reports found</h3>
            <p>
              {reports.length === 0
                ? "You have not submitted any crop problem reports yet."
                : "Try changing your search or filters."}
            </p>

            {reports.length === 0 && (
              <button
                type="button"
                className="crop-problem-primary-btn"
                onClick={openAddForm}
              >
                <i className="bi bi-plus-lg" />
                Report Your First Problem
              </button>
            )}
          </div>
        ) : (
          <div className="crop-problem-report-list">
            {filteredReports.map((report) => (
              <article className="crop-problem-report-card" key={report._id}>
                <div className="crop-problem-report-main">
                  {report.image && (
                    <a
                      className="crop-problem-report-image"
                      href={imageUrl(report.image)}
                      target="_blank"
                      rel="noreferrer"
                      title="Open crop photograph"
                    >
                      <img
                        src={imageUrl(report.image)}
                        alt={`${report.cropName} problem`}
                      />
                    </a>
                  )}

                  <div className="crop-problem-report-content">
                    <div className="crop-problem-report-top">
                      <div>
                        <span className="crop-problem-type-label">
                          {report.problemType}
                        </span>
                        <h3>{report.cropName}</h3>
                      </div>

                      <span
                        className={`crop-problem-status ${statusClass(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <div className="crop-problem-report-meta">
                      <span>
                        <i className="bi bi-calendar3" />
                        {formatDate(report.createdAt)}
                      </span>

                      <span
                        className={`crop-problem-severity ${severityClass(report.severity)}`}
                      >
                        {report.severity} Severity
                      </span>

                      {report.affectedArea > 0 && (
                        <span>
                          <i className="bi bi-bounding-box" />
                          {report.affectedArea} {report.areaUnit}
                        </span>
                      )}
                    </div>

                    {report.location && (
                      <p className="crop-problem-location">
                        <i className="bi bi-geo-alt" />
                        {report.location}
                      </p>
                    )}

                    <p className="crop-problem-description">
                      {report.description}
                    </p>

                    {report.symptoms && (
                      <p className="crop-problem-symptoms">
                        <strong>Symptoms:</strong> {report.symptoms}
                      </p>
                    )}

                    {report.adminResponse && (
                      <div className="crop-problem-admin-response">
                        <strong>
                          <i className="bi bi-chat-left-text" />
                          Admin Response
                        </strong>
                        <p>{report.adminResponse}</p>

                        {report.reviewedAt && (
                          <small>
                            Updated: {formatDate(report.reviewedAt)}
                          </small>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {report.status === "Submitted" && (
                  <div className="crop-problem-report-actions">
                    <button
                      type="button"
                      className="crop-problem-edit-btn"
                      onClick={() => openEditForm(report)}
                    >
                      <i className="bi bi-pencil-square" />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="crop-problem-delete-btn"
                      onClick={() => handleDelete(report._id)}
                      disabled={deletingId === report._id}
                    >
                      <i className="bi bi-trash3" />
                      {deletingId === report._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ReportCropProblem;
