
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./MyFarm.css";

const API_URL = "http://localhost:5000/api/farms";

const initialForm = {
  farmName: "",
  location: "",
  village: "",
  district: "",
  state: "Maharashtra",
  landArea: "",
  landUnit: "Acre",
  soilType: "",
  irrigationType: "",
  waterSource: "",
  description: ""
};

const soilOptions = [
  "Black",
  "Red",
  "Alluvial",
  "Loamy",
  "Sandy",
  "Clay",
  "Laterite",
  "Other"
];

const irrigationOptions = [
  "Drip Irrigation",
  "Sprinkler Irrigation",
  "Canal Irrigation",
  "Rainfed",
  "Borewell",
  "Other"
];

const waterOptions = [
  "Borewell",
  "Well",
  "River",
  "Canal",
  "Rainwater",
  "Other"
];

const MyFarm = () => {
  const { user, token } = useAuth();

  const [farms, setFarms] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [deleteId, setDeleteId] = useState(null);

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchFarms = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, { headers });

      setFarms(response.data.farms || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your farms."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFarms();
  }, [fetchFarms]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "landArea" ? value : value
    }));
  };

  const openAddForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (farm) => {
    setFormData({
      farmName: farm.farmName || "",
      location: farm.location || "",
      village: farm.village || "",
      district: farm.district || "",
      state: farm.state || "Maharashtra",
      landArea: String(farm.landArea ?? ""),
      landUnit: farm.landUnit || "Acre",
      soilType: farm.soilType || "",
      irrigationType: farm.irrigationType || "",
      waterSource: farm.waterSource || "",
      description: farm.description || ""
    });

    setEditingId(farm._id);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const requiredFields = [
      "farmName",
      "location",
      "district",
      "state",
      "landArea",
      "landUnit",
      "soilType",
      "irrigationType",
      "waterSource"
    ];

    for (const field of requiredFields) {
      if (!String(formData[field] ?? "").trim()) {
        setError("Please fill in all required fields.");
        return;
      }
    }

    const area = Number(formData.landArea);

    if (!Number.isFinite(area) || area < 0.1 || area > 100000) {
      setError("Land area must be between 0.1 and 100000.");
      return;
    }

    const payload = {
      ...formData,
      farmName: formData.farmName.trim(),
      location: formData.location.trim(),
      village: formData.village.trim(),
      district: formData.district.trim(),
      state: formData.state.trim(),
      landArea: area,
      description: formData.description.trim()
    };

    try {
      setSaving(true);

      let response;

      if (editingId) {
        response = await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers }
        );
      } else {
        response = await axios.post(
          API_URL,
          payload,
          { headers }
        );
      }

      setMessage(response.data.message);
      closeForm();
      await fetchFarms();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await axios.delete(
        `${API_URL}/${deleteId}`,
        { headers }
      );

      setFarms((previous) =>
        previous.filter((farm) => farm._id !== deleteId)
      );

      setMessage(response.data.message);
      setDeleteId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete farm."
      );
      setDeleteId(null);
    }
  };

  const filteredFarms = farms.filter((farm) => {
    const search = searchTerm.toLowerCase();

    return (
      farm.farmName?.toLowerCase().includes(search) ||
      farm.location?.toLowerCase().includes(search) ||
      farm.district?.toLowerCase().includes(search) ||
      farm.soilType?.toLowerCase().includes(search)
    );
  });

  const totalArea = farms.reduce(
    (total, farm) => total + (Number(farm.landArea) || 0),
    0
  );

  return (
    <div className="my-farm-page">

      {/* Header */}
      <div className="farm-page-header">
        <div>
          <span className="farm-eyebrow">
            <i className="bi bi-flower1"></i> FARM MANAGEMENT
          </span>

          <h1>My Farms</h1>

          <p>
            Manage your agricultural land, soil information and
            irrigation details in one place.
          </p>
        </div>

        <Link to="/farmer/dashboard" className="farm-back-btn">
          <i className="bi bi-arrow-left"></i>
          Dashboard
        </Link>
      </div>

      {/* Alerts */}
      {message && (
        <div className="farm-alert farm-alert-success">
          <i className="bi bi-check-circle-fill"></i>
          {message}
          <button onClick={() => setMessage("")} aria-label="Close">
            &times;
          </button>
        </div>
      )}

      {error && (
        <div className="farm-alert farm-alert-error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
          <button onClick={() => setError("")} aria-label="Close">
            &times;
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="farm-stats-grid">
        <div className="farm-stat-card">
          <div className="farm-stat-icon green">
            <i className="bi bi-houses-fill"></i>
          </div>
          <div>
            <span>Total Farms</span>
            <h3>{farms.length}</h3>
          </div>
        </div>

        <div className="farm-stat-card">
          <div className="farm-stat-icon orange">
            <i className="bi bi-bounding-box"></i>
          </div>
          <div>
            <span>Total Registered Area</span>
            <h3>{totalArea.toFixed(2)}</h3>
            <small>Sum of recorded units</small>
          </div>
        </div>

        <div className="farm-stat-card">
          <div className="farm-stat-icon blue">
            <i className="bi bi-moisture"></i>
          </div>
          <div>
            <span>Soil Types</span>
            <h3>
              {new Set(farms.map((farm) => farm.soilType)).size}
            </h3>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="farm-content-header">
        <div>
          <h2>Your Registered Farms</h2>
          <p>View and manage your farm records.</p>
        </div>

        <button className="farm-add-btn" onClick={openAddForm}>
          <i className="bi bi-plus-lg"></i>
          Add New Farm
        </button>
      </div>

      {/* Search */}
      <div className="farm-search-wrapper">
        <i className="bi bi-search"></i>
        <input
          type="text"
          placeholder="Search by farm name, location, district or soil..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Farm list */}
      {loading ? (
        <div className="farm-loading">
          <div className="spinner-border text-success"></div>
          <p>Loading your farms...</p>
        </div>
      ) : filteredFarms.length > 0 ? (
        <div className="farm-cards-grid">
          {filteredFarms.map((farm) => (
            <div className="farm-card" key={farm._id}>

              <div className="farm-card-top">
                <div className="farm-card-icon">
                  <i className="bi bi-tree-fill"></i>
                </div>

                <div className="farm-card-actions">
                  <button
                    className="farm-icon-btn"
                    onClick={() => openEditForm(farm)}
                    title="Edit farm"
                  >
                    <i className="bi bi-pencil-square"></i>
                  </button>

                  <button
                    className="farm-icon-btn delete"
                    onClick={() => setDeleteId(farm._id)}
                    title="Delete farm"
                  >
                    <i className="bi bi-trash3"></i>
                  </button>
                </div>
              </div>

              <h3>{farm.farmName}</h3>

              <p className="farm-card-location">
                <i className="bi bi-geo-alt-fill"></i>
                {farm.location}, {farm.district}
              </p>

              <div className="farm-card-divider"></div>

              <div className="farm-details-grid">
                <div>
                  <span>Land Area</span>
                  <strong>
                    {farm.landArea} {farm.landUnit}
                  </strong>
                </div>

                <div>
                  <span>Soil Type</span>
                  <strong>{farm.soilType}</strong>
                </div>

                <div>
                  <span>Irrigation</span>
                  <strong>{farm.irrigationType}</strong>
                </div>

                <div>
                  <span>Water Source</span>
                  <strong>{farm.waterSource}</strong>
                </div>
              </div>

              {farm.description && (
                <p className="farm-card-description">
                  {farm.description}
                </p>
              )}

              <div className="farm-card-footer">
                <span>
                  <i className="bi bi-calendar3"></i>
                  Added {new Date(farm.createdAt).toLocaleDateString("en-IN")}
                </span>

                <span className="farm-status">
                  <i className="bi bi-check-circle-fill"></i>
                  Registered
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="farm-empty-state">
          <div className="farm-empty-icon">
            <i className="bi bi-flower2"></i>
          </div>

          <h3>
            {searchTerm ? "No Matching Farms" : "No Farms Added Yet"}
          </h3>

          <p>
            {searchTerm
              ? "Try another search term."
              : "Start by registering your agricultural land to manage your farm information."}
          </p>

          {!searchTerm && (
            <button onClick={openAddForm} className="farm-add-btn">
              <i className="bi bi-plus-lg"></i>
              Register Your First Farm
            </button>
          )}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="farm-modal-overlay">
          <div className="farm-modal">

            <div className="farm-modal-header">
              <div>
                <span>FARM DETAILS</span>
                <h2>{editingId ? "Update Farm" : "Register New Farm"}</h2>
                <p>Enter your agricultural land information.</p>
              </div>

              <button onClick={closeForm} className="farm-modal-close">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="farm-form-section-title">
                <i className="bi bi-info-circle"></i>
                Basic Information
              </div>

              <div className="farm-form-grid">

                <div className="farm-form-group full">
                  <label>Farm Name *</label>
                  <input
                    type="text"
                    name="farmName"
                    placeholder="e.g. Green Valley Farm"
                    value={formData.farmName}
                    onChange={handleChange}
                    minLength="2"
                    maxLength="60"
                    required
                  />
                </div>

                <div className="farm-form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Village or area"
                    value={formData.location}
                    onChange={handleChange}
                    maxLength="100"
                    required
                  />
                </div>

                <div className="farm-form-group">
                  <label>Village</label>
                  <input
                    type="text"
                    name="village"
                    placeholder="Village name"
                    value={formData.village}
                    onChange={handleChange}
                    maxLength="60"
                  />
                </div>

                <div className="farm-form-group">
                  <label>District *</label>
                  <input
                    type="text"
                    name="district"
                    placeholder="e.g. Kolhapur"
                    value={formData.district}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="farm-form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="farm-form-section-title">
                <i className="bi bi-bounding-box"></i>
                Land Information
              </div>

              <div className="farm-form-grid">

                <div className="farm-form-group">
                  <label>Land Area *</label>
                  <input
                    type="number"
                    name="landArea"
                    placeholder="Enter land area"
                    value={formData.landArea}
                    onChange={handleChange}
                    min="0.1"
                    max="100000"
                    step="0.01"
                    required
                  />
                </div>

                <div className="farm-form-group">
                  <label>Area Unit *</label>
                  <select
                    name="landUnit"
                    value={formData.landUnit}
                    onChange={handleChange}
                    required
                  >
                    <option value="Acre">Acre</option>
                    <option value="Hectare">Hectare</option>
                  </select>
                </div>

                <div className="farm-form-group">
                  <label>Soil Type *</label>
                  <select
                    name="soilType"
                    value={formData.soilType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select soil type</option>
                    {soilOptions.map((soil) => (
                      <option key={soil} value={soil}>{soil}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="farm-form-section-title">
                <i className="bi bi-droplet-half"></i>
                Irrigation Information
              </div>

              <div className="farm-form-grid">

                <div className="farm-form-group">
                  <label>Irrigation Type *</label>
                  <select
                    name="irrigationType"
                    value={formData.irrigationType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select irrigation</option>
                    {irrigationOptions.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="farm-form-group">
                  <label>Water Source *</label>
                  <select
                    name="waterSource"
                    value={formData.waterSource}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select water source</option>
                    {waterOptions.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="farm-form-group full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    maxLength="500"
                    placeholder="Additional information about your farm..."
                    value={formData.description}
                    onChange={handleChange}
                  ></textarea>
                  <small>
                    {formData.description.length}/500 characters
                  </small>
                </div>

              </div>

              <div className="farm-modal-actions">
                <button
                  type="button"
                  className="farm-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="farm-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle"></i>
                      {editingId ? "Update Farm" : "Save Farm"}
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="farm-modal-overlay">
          <div className="farm-delete-modal">
            <div className="farm-delete-icon">
              <i className="bi bi-trash3"></i>
            </div>

            <h3>Delete Farm?</h3>

            <p>
              Are you sure you want to delete this farm?
              This action cannot be undone.
            </p>

            <div className="farm-modal-actions">
              <button
                className="farm-cancel-btn"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>

              <button
                className="farm-delete-confirm-btn"
                onClick={handleDelete}
              >
                Delete Farm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="farm-page-footer">
        <i className="bi bi-shield-check"></i>
        Your farm information is securely associated with your account.
        {user?.name ? ` Welcome, ${user.name}.` : ""}
      </div>

    </div>
  );
};

export default MyFarm;
