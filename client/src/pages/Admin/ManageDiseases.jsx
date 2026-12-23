
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./ManageDiseases.css";

const API_URL = "http://localhost:5000/api/diseases";

const emptyForm = {
  name: "",
  affectedCrops: "",
  symptoms: "",
  causes: "",
  severity: "Moderate",
  prevention: "",
  treatment: "",
  description: "",
  image: "",
};

const toList = (value) =>
  value.split(",").map((item) => item.trim()).filter(Boolean);

const ManageDiseases = () => {
  const { user, token } = useAuth();

  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingDisease, setEditingDisease] = useState(null);
  const [selectedDisease, setSelectedDisease] = useState(null);
  const [diseaseToDelete, setDiseaseToDelete] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH DISEASES
  const fetchDiseases = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);
      setDiseases(response.data.diseases || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load diseases. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDiseases();
  }, [token]);

  // STATISTICS
  const totalDiseases = diseases.length;
  const highSeverity = diseases.filter(
    (disease) => disease.severity === "High"
  ).length;
  const moderateSeverity = diseases.filter(
    (disease) => disease.severity === "Moderate"
  ).length;
  const lowSeverity = diseases.filter(
    (disease) => disease.severity === "Low"
  ).length;

  // SEARCH AND FILTER
  const filteredDiseases = useMemo(() => {
    const search = searchTerm.toLowerCase();

    return diseases.filter((disease) => {
      const matchesSearch =
        (disease.name || "").toLowerCase().includes(search) ||
        (disease.affectedCrops || []).join(" ").toLowerCase().includes(search);

      const matchesSeverity =
        severityFilter === "all" ||
        disease.severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [diseases, searchTerm, severityFilter]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingDisease(null);
    setFormData(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (disease) => {
    setEditingDisease(disease);

    setFormData({
      name: disease.name || "",
      affectedCrops: (disease.affectedCrops || []).join(", "),
      symptoms: (disease.symptoms || []).join(", "),
      causes: (disease.causes || []).join(", "),
      severity: disease.severity || "Moderate",
      prevention: (disease.prevention || []).join(", "),
      treatment: disease.treatment || "",
      description: disease.description || "",
      image: disease.image || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SAVE DISEASE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const payload = {
      ...formData,
      affectedCrops: toList(formData.affectedCrops),
      symptoms: toList(formData.symptoms),
      causes: toList(formData.causes),
      prevention: toList(formData.prevention),
    };

    if (
      !payload.name.trim() ||
      !payload.affectedCrops.length ||
      !payload.symptoms.length ||
      !payload.causes.length ||
      !payload.prevention.length ||
      !payload.treatment.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      if (editingDisease) {
        const response = await axios.put(
          `${API_URL}/${editingDisease._id}`,
          payload,
          authConfig
        );

        setDiseases((previous) =>
          previous.map((disease) =>
            disease._id === editingDisease._id
              ? response.data.disease
              : disease
          )
        );

        setMessage("Disease updated successfully.");
      } else {
        const response = await axios.post(
          API_URL,
          payload,
          authConfig
        );

        setDiseases((previous) => [
          response.data.disease,
          ...previous,
        ]);

        setMessage("Disease added successfully.");
      }

      setShowForm(false);
      setEditingDisease(null);
      setFormData(emptyForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save disease. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE DISEASE
  const handleDelete = async () => {
    if (!diseaseToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await axios.delete(
        `${API_URL}/${diseaseToDelete._id}`,
        authConfig
      );

      setDiseases((previous) =>
        previous.filter(
          (disease) => disease._id !== diseaseToDelete._id
        )
      );

      if (selectedDisease?._id === diseaseToDelete._id) {
        setSelectedDisease(null);
      }

      setDiseaseToDelete(null);
      setMessage("Disease deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete disease."
      );
    } finally {
      setDeleting(false);
    }
  };

  const severityClass = (severity) =>
    (severity || "Moderate").toLowerCase();

  return (
    <div className="manage-diseases-page">

      {/* HEADER */}
      <header className="md-header">
        <div>
          <div className="md-breadcrumb">
            <Link to="/admin/dashboard">Dashboard</Link>
            <i className="bi bi-chevron-right"></i>
            <span>Disease Advisory</span>
          </div>

          <h2>Disease Management</h2>
          <p>
            Maintain crop disease information, symptoms and treatment
            recommendations.
          </p>
        </div>

        <div className="md-header-actions">
          <div className="md-admin-profile">
            <div className="md-admin-avatar">
              <i className="bi bi-person-fill"></i>
            </div>
            <div>
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="md-add-btn" onClick={openAddForm}>
            <i className="bi bi-plus-lg"></i>
            Add Disease
          </button>
        </div>
      </header>

      {/* ALERTS */}
      {message && (
        <div className="alert alert-success d-flex justify-content-between">
          <span>
            <i className="bi bi-check-circle-fill me-2"></i>
            {message}
          </span>
          <button
            className="btn-close"
            onClick={() => setMessage("")}
          ></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex justify-content-between">
          <span>
            <i className="bi bi-exclamation-circle-fill me-2"></i>
            {error}
          </span>
          <button
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="md-stats-grid">
        <div className="md-stat-card">
          <div className="md-stat-icon total">
            <i className="bi bi-virus"></i>
          </div>
          <div>
            <span>Total Diseases</span>
            <h3>{loading ? "--" : totalDiseases}</h3>
            <small>Registered disease records</small>
          </div>
        </div>

        <div className="md-stat-card">
          <div className="md-stat-icon high">
            <i className="bi bi-exclamation-triangle"></i>
          </div>
          <div>
            <span>High Severity</span>
            <h3>{loading ? "--" : highSeverity}</h3>
            <small>Requires close attention</small>
          </div>
        </div>

        <div className="md-stat-card">
          <div className="md-stat-icon moderate">
            <i className="bi bi-shield-exclamation"></i>
          </div>
          <div>
            <span>Moderate Severity</span>
            <h3>{loading ? "--" : moderateSeverity}</h3>
            <small>Moderate risk diseases</small>
          </div>
        </div>

        <div className="md-stat-card">
          <div className="md-stat-icon low">
            <i className="bi bi-shield-check"></i>
          </div>
          <div>
            <span>Low Severity</span>
            <h3>{loading ? "--" : lowSeverity}</h3>
            <small>Lower risk diseases</small>
          </div>
        </div>
      </section>

      {/* DISEASE TABLE */}
      <section className="md-table-section">
        <div className="md-table-heading">
          <div>
            <h4>Disease Library</h4>
            <p>All disease records stored in MongoDB.</p>
          </div>

          <div className="md-heading-actions">
            <span className="md-record-count">
              {loading ? "Loading..." : `${filteredDiseases.length} Records`}
            </span>

            <button
              className="md-refresh-btn"
              onClick={fetchDiseases}
              disabled={loading}
              title="Refresh diseases"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="md-filters">
          <div className="md-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search disease or affected crop..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          <select
            className="md-filter-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="all">All Severity Levels</option>
            <option value="High">High</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table md-table align-middle">
            <thead>
              <tr>
                <th>DISEASE</th>
                <th>AFFECTED CROPS</th>
                <th>SEVERITY</th>
                <th>SYMPTOMS</th>
                <th>PREVENTION</th>
                <th className="text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="md-empty-state">
                      <div className="spinner-border text-success"></div>
                      <h5>Loading Diseases...</h5>
                      <p>Fetching disease records from MongoDB.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredDiseases.length > 0 ? (
                filteredDiseases.map((disease) => (
                  <tr key={disease._id}>
                    <td>
                      <div className="md-disease-info">
                        {disease.image ? (
                          <img
                            src={disease.image}
                            alt={disease.name}
                            className="md-disease-image"
                          />
                        ) : (
                          <div className="md-disease-placeholder">
                            <i className="bi bi-virus"></i>
                          </div>
                        )}
                        <div>
                          <strong>{disease.name}</strong>
                          <small>Disease record</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="md-crop-tags">
                        {(disease.affectedCrops || []).map((crop, index) => (
                          <span key={`${crop}-${index}`}>{crop}</span>
                        ))}
                      </div>
                    </td>

                    <td>
                      <span className={`md-severity-badge ${severityClass(disease.severity)}`}>
                        {disease.severity}
                      </span>
                    </td>

                    <td>
                      <span className="md-cell-text">
                        {(disease.symptoms || []).slice(0, 2).join(", ")}
                      </span>
                    </td>

                    <td>
                      <span className="md-cell-text">
                        {(disease.prevention || []).slice(0, 2).join(", ")}
                      </span>
                    </td>

                    <td>
                      <div className="md-actions">
                        <button
                          className="md-action-btn view"
                          title="View disease"
                          onClick={() => setSelectedDisease(disease)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          className="md-action-btn edit"
                          title="Edit disease"
                          onClick={() => openEditForm(disease)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          className="md-action-btn delete"
                          title="Delete disease"
                          onClick={() => setDiseaseToDelete(disease)}
                        >
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="md-empty-state">
                      <i className="bi bi-virus"></i>
                      <h5>No Diseases Found</h5>
                      <p>
                        {diseases.length === 0
                          ? "Your disease library is empty. Add your first disease."
                          : "Try changing your search or severity filter."}
                      </p>
                      {diseases.length === 0 && (
                        <button className="md-add-btn" onClick={openAddForm}>
                          <i className="bi bi-plus-lg"></i>
                          Add First Disease
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div
          className="md-modal-backdrop"
          onClick={() => !saving && setShowForm(false)}
        >
          <div className="md-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="md-modal-header">
              <div>
                <span>DISEASE MANAGEMENT</span>
                <h4>{editingDisease ? "Edit Disease" : "Add New Disease"}</h4>
                <p>Enter accurate crop disease information.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="md-form-grid">
                <div className="md-form-group">
                  <label>Disease Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Cotton Leaf Curl Virus"
                    required
                    maxLength="100"
                  />
                </div>

                <div className="md-form-group">
                  <label>Severity *</label>
                  <select
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    required
                  >
                    <option>Low</option>
                    <option>Moderate</option>
                    <option>High</option>
                  </select>
                </div>

                <div className="md-form-group md-full-width">
                  <label>Affected Crops *</label>
                  <input
                    name="affectedCrops"
                    value={formData.affectedCrops}
                    onChange={handleChange}
                    placeholder="Cotton, Tomato, Chilli"
                    required
                  />
                  <small>Separate multiple crop names with commas.</small>
                </div>

                <div className="md-form-group md-full-width">
                  <label>Symptoms *</label>
                  <textarea
                    name="symptoms"
                    value={formData.symptoms}
                    onChange={handleChange}
                    placeholder="Yellow leaves, leaf curling, wilting"
                    rows="2"
                    required
                  />
                  <small>Separate multiple symptoms with commas.</small>
                </div>

                <div className="md-form-group md-full-width">
                  <label>Causes *</label>
                  <textarea
                    name="causes"
                    value={formData.causes}
                    onChange={handleChange}
                    placeholder="Virus infection, infected planting material..."
                    rows="2"
                    required
                  />
                  <small>Separate multiple causes with commas.</small>
                </div>

                <div className="md-form-group md-full-width">
                  <label>Prevention Methods *</label>
                  <textarea
                    name="prevention"
                    value={formData.prevention}
                    onChange={handleChange}
                    placeholder="Use healthy seeds, remove infected plants..."
                    rows="2"
                    required
                  />
                  <small>Separate multiple methods with commas.</small>
                </div>

                <div className="md-form-group md-full-width">
                  <label>Treatment *</label>
                  <textarea
                    name="treatment"
                    value={formData.treatment}
                    onChange={handleChange}
                    placeholder="Describe recommended disease management steps..."
                    rows="3"
                    required
                    maxLength="2000"
                  />
                </div>

                <div className="md-form-group md-full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Additional information about this disease..."
                    rows="3"
                    maxLength="1500"
                  />
                </div>

                <div className="md-form-group md-full-width">
                  <label>Disease Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/disease-image.jpg"
                  />
                </div>
              </div>

              {error && (
                <div className="alert alert-danger mt-3">{error}</div>
              )}

              <div className="md-form-actions">
                <button
                  type="button"
                  className="md-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="md-submit-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-2"></i>
                      {editingDisease ? "Update Disease" : "Save Disease"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW DETAILS */}
      {selectedDisease && (
        <div
          className="md-modal-backdrop"
          onClick={() => setSelectedDisease(null)}
        >
          <div className="md-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="md-modal-header">
              <div>
                <span>DISEASE INFORMATION</span>
                <h4>{selectedDisease.name}</h4>
              </div>
              <button onClick={() => setSelectedDisease(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {selectedDisease.image && (
              <img
                src={selectedDisease.image}
                alt={selectedDisease.name}
                className="md-details-image"
              />
            )}

            <div className="md-detail-list">
              <div>
                <span>Severity</span>
                <strong>{selectedDisease.severity}</strong>
              </div>
              <div>
                <span>Affected Crops</span>
                <strong>{(selectedDisease.affectedCrops || []).join(", ")}</strong>
              </div>
              <div>
                <span>Symptoms</span>
                <strong>{(selectedDisease.symptoms || []).join(", ")}</strong>
              </div>
              <div>
                <span>Causes</span>
                <strong>{(selectedDisease.causes || []).join(", ")}</strong>
              </div>
              <div>
                <span>Prevention</span>
                <strong>{(selectedDisease.prevention || []).join(", ")}</strong>
              </div>
              <div>
                <span>Treatment</span>
                <p>{selectedDisease.treatment}</p>
              </div>
              <div>
                <span>Description</span>
                <p>{selectedDisease.description || "No additional description."}</p>
              </div>
            </div>

            <button
              className="md-submit-btn md-details-close"
              onClick={() => setSelectedDisease(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {diseaseToDelete && (
        <div className="md-modal-backdrop">
          <div className="md-delete-modal">
            <div className="md-delete-icon">
              <i className="bi bi-trash3"></i>
            </div>
            <h4>Delete Disease?</h4>
            <p>
              Are you sure you want to delete{" "}
              <strong>{diseaseToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="md-form-actions">
              <button
                className="md-cancel-btn"
                disabled={deleting}
                onClick={() => setDiseaseToDelete(null)}
              >
                Cancel
              </button>
              <button
                className="md-confirm-delete"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Deleting..." : "Delete Disease"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageDiseases;
