
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./ManageCrops.css";

const API_URL = "http://localhost:5000/api/crops";

const emptyForm = {
  name: "",
  category: "Cereal",
  season: "Kharif",
  soilType: "",
  waterRequirement: "Medium",
  duration: "",
  description: "",
  image: "",
};

const ManageCrops = () => {
  const { user, token } = useAuth();

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [seasonFilter, setSeasonFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [cropToDelete, setCropToDelete] = useState(null);

  const [formData, setFormData] = useState({ ...emptyForm });

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // LOAD CROPS FROM DATABASE
  const fetchCrops = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);

      setCrops(response.data.crops || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load crops. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // STATISTICS
  const totalCrops = crops.length;

  const categories = [
    ...new Set(crops.map((crop) => crop.category).filter(Boolean)),
  ];

  const kharifCrops = crops.filter((crop) =>
    (crop.season || "").toLowerCase().includes("kharif")
  ).length;

  const rabiCrops = crops.filter((crop) =>
    (crop.season || "").toLowerCase().includes("rabi")
  ).length;

  // SEARCH AND FILTER
  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (crop.name || "").toLowerCase().includes(search) ||
        (crop.category || "").toLowerCase().includes(search) ||
        (crop.season || "").toLowerCase().includes(search) ||
        (crop.soilType || "").toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "all" ||
        crop.category === categoryFilter;

      const matchesSeason =
        seasonFilter === "all" ||
        (crop.season || "").toLowerCase().includes(seasonFilter);

      return matchesSearch && matchesCategory && matchesSeason;
    });
  }, [crops, searchTerm, categoryFilter, seasonFilter]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingCrop(null);
    setFormData({ ...emptyForm });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (crop) => {
    setEditingCrop(crop);

    setFormData({
      name: crop.name || "",
      category: crop.category || "Cereal",
      season: crop.season || "Kharif",
      soilType: crop.soilType || "",
      waterRequirement: crop.waterRequirement || "Medium",
      duration: crop.duration ?? "",
      description: crop.description || "",
      image: crop.image || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // FORM INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SAVE / UPDATE CROP
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      season: formData.season,
      soilType: formData.soilType.trim(),
      waterRequirement: formData.waterRequirement,
      duration: Number(formData.duration),
      description: formData.description.trim(),
      image: formData.image.trim(),
    };

    // FRONTEND VALIDATION
    if (
      !payload.name ||
      !payload.category ||
      !payload.season ||
      !payload.soilType ||
      !payload.waterRequirement ||
      !payload.description ||
      !Number.isInteger(payload.duration) ||
      payload.duration < 1 ||
      payload.duration > 1000
    ) {
      setError("Please complete all required fields correctly.");
      return;
    }

    try {
      setSaving(true);

      if (editingCrop) {
        const response = await axios.put(
          `${API_URL}/${editingCrop._id}`,
          payload,
          authConfig
        );

        const updatedCrop = response.data.crop;

        setCrops((previous) =>
          previous.map((crop) =>
            crop._id === editingCrop._id ? updatedCrop : crop
          )
        );

        setMessage("Crop updated successfully.");
      } else {
        const response = await axios.post(
          API_URL,
          payload,
          authConfig
        );

        setCrops((previous) => [
          response.data.crop,
          ...previous,
        ]);

        setMessage("New crop added successfully.");
      }

      setShowForm(false);
      setEditingCrop(null);
      setFormData({ ...emptyForm });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save crop. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE CROP
  const handleDelete = async () => {
    if (!cropToDelete) return;

    try {
      setDeleting(true);
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/${cropToDelete._id}`,
        authConfig
      );

      setCrops((previous) =>
        previous.filter((crop) => crop._id !== cropToDelete._id)
      );

      if (selectedCrop?._id === cropToDelete._id) {
        setSelectedCrop(null);
      }

      setCropToDelete(null);
      setMessage("Crop deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete crop."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="manage-crops-page">

      {/* HEADER */}
      <header className="mc-header">
        <div>
          <div className="mc-breadcrumb">
            <Link to="/admin/dashboard">Dashboard</Link>
            <i className="bi bi-chevron-right"></i>
            <span>Manage Crops</span>
          </div>

          <h2>Manage Crops</h2>
          <p>
            Build and maintain the AgriSmart crop information library.
          </p>
        </div>

        <div className="mc-header-actions">
          <div className="mc-admin-profile">
            <div className="mc-admin-avatar">
              <i className="bi bi-person-fill"></i>
            </div>
            <div>
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="mc-add-btn" onClick={openAddForm}>
            <i className="bi bi-plus-lg"></i>
            Add New Crop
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
      <section className="mc-stats-grid">
        <div className="mc-stat-card">
          <div className="mc-stat-icon total">
            <i className="bi bi-flower1"></i>
          </div>
          <div>
            <span>Total Crops</span>
            <h3>{loading ? "--" : totalCrops}</h3>
            <small>Crop records in database</small>
          </div>
        </div>

        <div className="mc-stat-card">
          <div className="mc-stat-icon category">
            <i className="bi bi-grid"></i>
          </div>
          <div>
            <span>Crop Categories</span>
            <h3>{loading ? "--" : categories.length}</h3>
            <small>Different crop groups</small>
          </div>
        </div>

        <div className="mc-stat-card">
          <div className="mc-stat-icon kharif">
            <i className="bi bi-cloud-rain"></i>
          </div>
          <div>
            <span>Kharif Crops</span>
            <h3>{loading ? "--" : kharifCrops}</h3>
            <small>Including multi-season crops</small>
          </div>
        </div>

        <div className="mc-stat-card">
          <div className="mc-stat-icon rabi">
            <i className="bi bi-sun"></i>
          </div>
          <div>
            <span>Rabi Crops</span>
            <h3>{loading ? "--" : rabiCrops}</h3>
            <small>Including multi-season crops</small>
          </div>
        </div>
      </section>

      {/* CROPS TABLE */}
      <section className="mc-table-section">
        <div className="mc-table-heading">
          <div>
            <h4>Crop Library</h4>
            <p>Manage crop information stored in MongoDB.</p>
          </div>

          <div className="mc-heading-actions">
            <span className="mc-record-count">
              {loading ? "Loading..." : `${filteredCrops.length} Records`}
            </span>

            <button
              className="mc-refresh-btn"
              onClick={fetchCrops}
              disabled={loading}
              title="Refresh crops"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mc-filters">
          <div className="mc-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search crop name, category, soil..."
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
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="mc-filter-select"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
            className="mc-filter-select"
          >
            <option value="all">All Seasons</option>
            <option value="kharif">Kharif</option>
            <option value="rabi">Rabi</option>
            <option value="zaid">Zaid</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table mc-table align-middle">
            <thead>
              <tr>
                <th>CROP</th>
                <th>CATEGORY</th>
                <th>SEASON</th>
                <th>SUITABLE SOIL</th>
                <th>WATER</th>
                <th>DURATION</th>
                <th className="text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="mc-empty-state">
                      <div className="spinner-border text-success"></div>
                      <h5>Loading Crops...</h5>
                      <p>Fetching crop records from MongoDB.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredCrops.length > 0 ? (
                filteredCrops.map((crop) => (
                  <tr key={crop._id}>
                    <td>
                      <div className="mc-crop-info">
                        {crop.image ? (
                          <img
                            src={crop.image}
                            alt={crop.name}
                            className="mc-crop-image"
                          />
                        ) : (
                          <div className="mc-crop-placeholder">
                            <i className="bi bi-flower1"></i>
                          </div>
                        )}

                        <div>
                          <strong>{crop.name}</strong>
                          <small>Crop record</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="mc-category-badge">
                        {crop.category}
                      </span>
                    </td>

                    <td>{crop.season}</td>
                    <td>{crop.soilType || "Not provided"}</td>

                    <td>
                      <span
                        className={`mc-water-badge ${(crop.waterRequirement || "medium").toLowerCase()}`}
                      >
                        {crop.waterRequirement || "Medium"}
                      </span>
                    </td>

                    <td>
                      {crop.duration
                        ? `${crop.duration} days`
                        : "Not provided"}
                    </td>

                    <td>
                      <div className="mc-actions">
                        <button
                          className="mc-action-btn view"
                          title="View crop"
                          onClick={() => setSelectedCrop(crop)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          className="mc-action-btn edit"
                          title="Edit crop"
                          onClick={() => openEditForm(crop)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          className="mc-action-btn delete"
                          title="Delete crop"
                          onClick={() => setCropToDelete(crop)}
                        >
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="mc-empty-state">
                      <i className="bi bi-flower1"></i>
                      <h5>No Crops Found</h5>
                      <p>
                        {crops.length === 0
                          ? "Your crop library is empty. Add your first crop."
                          : "Try changing your search or filters."}
                      </p>

                      {crops.length === 0 && (
                        <button
                          className="mc-add-btn"
                          onClick={openAddForm}
                        >
                          <i className="bi bi-plus-lg"></i>
                          Add First Crop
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

      {/* ADD / EDIT CROP MODAL */}
      {showForm && (
        <div
          className="mc-modal-backdrop"
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            className="mc-form-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mc-modal-header">
              <div>
                <span>CROP MANAGEMENT</span>
                <h4>{editingCrop ? "Edit Crop" : "Add New Crop"}</h4>
                <p>Enter accurate crop information for farmers.</p>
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
              <div className="mc-form-grid">

                <div className="mc-form-group">
                  <label>Crop Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Wheat"
                    required
                    maxLength="60"
                  />
                </div>

                <div className="mc-form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option>Cereal</option>
                    <option>Pulse</option>
                    <option>Commercial</option>
                    <option>Oilseed</option>
                    <option>Vegetable</option>
                    <option>Fruit</option>
                    <option>Spice</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="mc-form-group">
                  <label>Growing Season *</label>
                  <select
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    required
                  >
                    <option>Kharif</option>
                    <option>Rabi</option>
                    <option>Zaid</option>
                    <option>Kharif / Rabi</option>
                    <option>Year-round</option>
                  </select>
                </div>

                <div className="mc-form-group">
                  <label>Suitable Soil *</label>
                  <input
                    name="soilType"
                    value={formData.soilType}
                    onChange={handleChange}
                    placeholder="e.g. Black soil, Loamy soil"
                    required
                  />
                </div>

                <div className="mc-form-group">
                  <label>Water Requirement *</label>
                  <select
                    name="waterRequirement"
                    value={formData.waterRequirement}
                    onChange={handleChange}
                    required
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div className="mc-form-group">
                  <label>Crop Duration (Days) *</label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 120"
                    min="1"
                    max="1000"
                    required
                  />
                </div>

                <div className="mc-form-group mc-full-width">
                  <label>Crop Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/crop-image.jpg"
                  />
                </div>

                <div className="mc-form-group mc-full-width">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter crop information, growing conditions and other details..."
                    rows="4"
                    required
                    maxLength="1000"
                  ></textarea>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger mt-3">
                  {error}
                </div>
              )}

              <div className="mc-form-actions">
                <button
                  type="button"
                  className="mc-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mc-submit-btn"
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
                      {editingCrop ? "Update Crop" : "Save Crop"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW CROP DETAILS */}
      {selectedCrop && (
        <div
          className="mc-modal-backdrop"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="mc-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mc-modal-header">
              <div>
                <span>CROP INFORMATION</span>
                <h4>{selectedCrop.name}</h4>
              </div>

              <button onClick={() => setSelectedCrop(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {selectedCrop.image && (
              <img
                src={selectedCrop.image}
                alt={selectedCrop.name}
                className="mc-details-image"
              />
            )}

            <div className="mc-detail-list">
              <div>
                <span>Category</span>
                <strong>{selectedCrop.category}</strong>
              </div>

              <div>
                <span>Season</span>
                <strong>{selectedCrop.season}</strong>
              </div>

              <div>
                <span>Suitable Soil</span>
                <strong>{selectedCrop.soilType || "Not provided"}</strong>
              </div>

              <div>
                <span>Water Requirement</span>
                <strong>
                  {selectedCrop.waterRequirement || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>
                  {selectedCrop.duration
                    ? `${selectedCrop.duration} days`
                    : "Not provided"}
                </strong>
              </div>

              <div className="mc-description-row">
                <span>Description</span>
                <p>
                  {selectedCrop.description || "No description available."}
                </p>
              </div>
            </div>

            <button
              className="mc-submit-btn mc-details-close"
              onClick={() => setSelectedCrop(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {cropToDelete && (
        <div className="mc-modal-backdrop">
          <div className="mc-delete-modal">
            <div className="mc-delete-icon">
              <i className="bi bi-trash3"></i>
            </div>

            <h4>Delete Crop?</h4>

            <p>
              Are you sure you want to delete{" "}
              <strong>{cropToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="mc-form-actions">
              <button
                className="mc-cancel-btn"
                disabled={deleting}
                onClick={() => setCropToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="mc-confirm-delete"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Deleting..." : "Delete Crop"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCrops;
