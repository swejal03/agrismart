
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./ManageSoils.css";

const API_URL = "http://localhost:5000/api/soils";

const emptyForm = {
  name: "",
  type: "Alluvial",
  phLevel: "7",
  texture: "",
  drainage: "Moderate",
  nutrients: "",
  suitableCrops: "",
  description: "",
  image: "",
};

const ManageSoils = () => {
  const { user, token } = useAuth();

  const [soils, setSoils] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [drainageFilter, setDrainageFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingSoil, setEditingSoil] = useState(null);
  const [selectedSoil, setSelectedSoil] = useState(null);
  const [soilToDelete, setSoilToDelete] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH SOILS
  const fetchSoils = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);
      setSoils(response.data.soils || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load soil records. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchSoils();
    } else {
      setLoading(false);
    }
  }, [token]);

  // STATISTICS
  const totalSoils = soils.length;

  const soilTypes = [
    ...new Set(soils.map((soil) => soil.type).filter(Boolean)),
  ];

  const goodDrainage = soils.filter(
    (soil) => soil.drainage === "Good"
  ).length;

  const averagePH = soils.length
    ? (
        soils.reduce(
          (total, soil) => total + Number(soil.phLevel || 0),
          0
        ) / soils.length
      ).toFixed(1)
    : "0.0";

  // SEARCH AND FILTER
  const filteredSoils = useMemo(() => {
    return soils.filter((soil) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (soil.name || "").toLowerCase().includes(search) ||
        (soil.type || "").toLowerCase().includes(search) ||
        (soil.texture || "").toLowerCase().includes(search) ||
        (soil.suitableCrops || "").toLowerCase().includes(search);

      const matchesType =
        typeFilter === "all" || soil.type === typeFilter;

      const matchesDrainage =
        drainageFilter === "all" ||
        soil.drainage === drainageFilter;

      return matchesSearch && matchesType && matchesDrainage;
    });
  }, [soils, searchTerm, typeFilter, drainageFilter]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingSoil(null);
    setFormData(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (soil) => {
    setEditingSoil(soil);

    setFormData({
      name: soil.name || "",
      type: soil.type || "Alluvial",
      phLevel: soil.phLevel ?? "7",
      texture: soil.texture || "",
      drainage: soil.drainage || "Moderate",
      nutrients: soil.nutrients || "",
      suitableCrops: soil.suitableCrops || "",
      description: soil.description || "",
      image: soil.image || "",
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

  // ADD OR UPDATE SOIL
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const payload = {
      ...formData,
      name: formData.name.trim(),
      phLevel: Number(formData.phLevel),
      texture: formData.texture.trim(),
      nutrients: formData.nutrients.trim(),
      suitableCrops: formData.suitableCrops.trim(),
      description: formData.description.trim(),
      image: formData.image.trim(),
    };

    if (
      !payload.name ||
      !payload.type ||
      formData.phLevel === "" ||
      Number.isNaN(payload.phLevel) ||
      payload.phLevel < 0 ||
      payload.phLevel > 14 ||
      !payload.texture ||
      !payload.drainage ||
      !payload.nutrients ||
      !payload.suitableCrops ||
      !payload.description
    ) {
      setError("Please complete all required fields correctly.");
      return;
    }

    try {
      setSaving(true);

      if (editingSoil) {
        const response = await axios.put(
          `${API_URL}/${editingSoil._id}`,
          payload,
          authConfig
        );

        setSoils((previous) =>
          previous.map((soil) =>
            soil._id === editingSoil._id
              ? response.data.soil
              : soil
          )
        );

        setMessage("Soil record updated successfully.");
      } else {
        const response = await axios.post(
          API_URL,
          payload,
          authConfig
        );

        setSoils((previous) => [
          response.data.soil,
          ...previous,
        ]);

        setMessage("New soil record added successfully.");
      }

      setShowForm(false);
      setEditingSoil(null);
      setFormData(emptyForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save soil record. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE SOIL
  const handleDelete = async () => {
    if (!soilToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await axios.delete(
        `${API_URL}/${soilToDelete._id}`,
        authConfig
      );

      setSoils((previous) =>
        previous.filter((soil) => soil._id !== soilToDelete._id)
      );

      if (selectedSoil?._id === soilToDelete._id) {
        setSelectedSoil(null);
      }

      setSoilToDelete(null);
      setMessage("Soil record deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete soil record."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="manage-soils-page">

      {/* HEADER */}
      <header className="ms-header">
        <div>
          <div className="ms-breadcrumb">
            <Link to="/admin/dashboard">Dashboard</Link>
            <i className="bi bi-chevron-right"></i>
            <span>Manage Soils</span>
          </div>

          <h2>Manage Soils</h2>
          <p>
            Maintain soil information to support accurate crop advisory.
          </p>
        </div>

        <div className="ms-header-actions">
          <div className="ms-admin-profile">
            <div className="ms-admin-avatar">
              <i className="bi bi-person-fill"></i>
            </div>
            <div>
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="ms-add-btn" onClick={openAddForm}>
            <i className="bi bi-plus-lg"></i>
            Add New Soil
          </button>
        </div>
      </header>

      {/* SUCCESS MESSAGE */}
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

      {/* ERROR MESSAGE */}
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
      <section className="ms-stats-grid">
        <div className="ms-stat-card">
          <div className="ms-stat-icon total">
            <i className="bi bi-layers"></i>
          </div>
          <div>
            <span>Total Soil Records</span>
            <h3>{loading ? "--" : totalSoils}</h3>
            <small>Soils stored in database</small>
          </div>
        </div>

        <div className="ms-stat-card">
          <div className="ms-stat-icon types">
            <i className="bi bi-grid"></i>
          </div>
          <div>
            <span>Soil Types</span>
            <h3>{loading ? "--" : soilTypes.length}</h3>
            <small>Different soil categories</small>
          </div>
        </div>

        <div className="ms-stat-card">
          <div className="ms-stat-icon ph">
            <i className="bi bi-droplet-half"></i>
          </div>
          <div>
            <span>Average pH Level</span>
            <h3>{loading ? "--" : averagePH}</h3>
            <small>Across available records</small>
          </div>
        </div>

        <div className="ms-stat-card">
          <div className="ms-stat-icon drainage">
            <i className="bi bi-water"></i>
          </div>
          <div>
            <span>Good Drainage</span>
            <h3>{loading ? "--" : goodDrainage}</h3>
            <small>Soils with good drainage</small>
          </div>
        </div>
      </section>

      {/* SOIL TABLE */}
      <section className="ms-table-section">
        <div className="ms-table-heading">
          <div>
            <h4>Soil Library</h4>
            <p>Manage soil properties and suitable crops.</p>
          </div>

          <div className="ms-heading-actions">
            <span className="ms-record-count">
              {loading ? "Loading..." : `${filteredSoils.length} Records`}
            </span>

            <button
              className="ms-refresh-btn"
              onClick={fetchSoils}
              disabled={loading}
              title="Refresh soils"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>
          </div>
        </div>

        {/* FILTERS */}
        <div className="ms-filters">
          <div className="ms-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search soil name, type, texture, crop..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="ms-filter-select"
          >
            <option value="all">All Soil Types</option>
            {soilTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={drainageFilter}
            onChange={(e) => setDrainageFilter(e.target.value)}
            className="ms-filter-select"
          >
            <option value="all">All Drainage</option>
            <option value="Poor">Poor</option>
            <option value="Moderate">Moderate</option>
            <option value="Good">Good</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table ms-table align-middle">
            <thead>
              <tr>
                <th>SOIL</th>
                <th>TYPE</th>
                <th>pH LEVEL</th>
                <th>TEXTURE</th>
                <th>DRAINAGE</th>
                <th>SUITABLE CROPS</th>
                <th className="text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="ms-empty-state">
                      <div className="spinner-border text-success"></div>
                      <h5>Loading Soil Records...</h5>
                      <p>Fetching records from MongoDB.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredSoils.length > 0 ? (
                filteredSoils.map((soil) => (
                  <tr key={soil._id}>
                    <td>
                      <div className="ms-soil-info">
                        {soil.image ? (
                          <img
                            src={soil.image}
                            alt={soil.name}
                            className="ms-soil-image"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="ms-soil-placeholder">
                            <i className="bi bi-layers"></i>
                          </div>
                        )}
                        <div>
                          <strong>{soil.name}</strong>
                          <small>Soil record</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="ms-type-badge">
                        {soil.type}
                      </span>
                    </td>

                    <td>
                      <strong>{soil.phLevel}</strong>
                    </td>

                    <td>{soil.texture}</td>

                    <td>
                      <span
                        className={`ms-drainage-badge ${(soil.drainage || "").toLowerCase()}`}
                      >
                        {soil.drainage}
                      </span>
                    </td>

                    <td>
                      <span className="ms-crops-text">
                        {soil.suitableCrops}
                      </span>
                    </td>

                    <td>
                      <div className="ms-actions">
                        <button
                          className="ms-action-btn view"
                          title="View soil"
                          onClick={() => setSelectedSoil(soil)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          className="ms-action-btn edit"
                          title="Edit soil"
                          onClick={() => openEditForm(soil)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          className="ms-action-btn delete"
                          title="Delete soil"
                          onClick={() => setSoilToDelete(soil)}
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
                    <div className="ms-empty-state">
                      <i className="bi bi-layers"></i>
                      <h5>No Soil Records Found</h5>
                      <p>
                        {soils.length === 0
                          ? "Your soil library is empty. Add your first soil record."
                          : "Try changing your search or filters."}
                      </p>

                      {soils.length === 0 && (
                        <button
                          className="ms-add-btn"
                          onClick={openAddForm}
                        >
                          <i className="bi bi-plus-lg"></i>
                          Add First Soil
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

      {/* ADD / EDIT SOIL MODAL */}
      {showForm && (
        <div
          className="ms-modal-backdrop"
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            className="ms-form-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ms-modal-header">
              <div>
                <span>SOIL MANAGEMENT</span>
                <h4>{editingSoil ? "Edit Soil" : "Add New Soil"}</h4>
                <p>
                  Enter accurate soil properties for crop advisory.
                </p>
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
              <div className="ms-form-grid">
                <div className="ms-form-group">
                  <label>Soil Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Black Cotton Soil"
                    required
                    maxLength="80"
                  />
                </div>

                <div className="ms-form-group">
                  <label>Soil Type *</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                  >
                    <option>Alluvial</option>
                    <option>Black</option>
                    <option>Red</option>
                    <option>Laterite</option>
                    <option>Arid</option>
                    <option>Forest</option>
                    <option>Mountain</option>
                    <option>Peaty</option>
                    <option>Saline</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="ms-form-group">
                  <label>pH Level *</label>
                  <input
                    type="number"
                    name="phLevel"
                    value={formData.phLevel}
                    onChange={handleChange}
                    placeholder="e.g. 7.0"
                    min="0"
                    max="14"
                    step="0.1"
                    required
                  />
                  <small>Enter a value between 0 and 14.</small>
                </div>

                <div className="ms-form-group">
                  <label>Soil Texture *</label>
                  <input
                    name="texture"
                    value={formData.texture}
                    onChange={handleChange}
                    placeholder="e.g. Clayey, Loamy, Sandy"
                    required
                    maxLength="100"
                  />
                </div>

                <div className="ms-form-group">
                  <label>Drainage *</label>
                  <select
                    name="drainage"
                    value={formData.drainage}
                    onChange={handleChange}
                    required
                  >
                    <option>Poor</option>
                    <option>Moderate</option>
                    <option>Good</option>
                  </select>
                </div>

                <div className="ms-form-group">
                  <label>Suitable Crops *</label>
                  <input
                    name="suitableCrops"
                    value={formData.suitableCrops}
                    onChange={handleChange}
                    placeholder="e.g. Cotton, Wheat, Sugarcane"
                    required
                    maxLength="500"
                  />
                </div>

                <div className="ms-form-group ms-full-width">
                  <label>Nutrients *</label>
                  <textarea
                    name="nutrients"
                    value={formData.nutrients}
                    onChange={handleChange}
                    placeholder="Mention important nutrients and fertility characteristics..."
                    rows="3"
                    required
                    maxLength="500"
                  ></textarea>
                </div>

                <div className="ms-form-group ms-full-width">
                  <label>Soil Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/soil-image.jpg"
                  />
                </div>

                <div className="ms-form-group ms-full-width">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe soil properties, distribution and agricultural uses..."
                    rows="4"
                    required
                    maxLength="1500"
                  ></textarea>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger mt-3">
                  {error}
                </div>
              )}

              <div className="ms-form-actions">
                <button
                  type="button"
                  className="ms-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ms-submit-btn"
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
                      {editingSoil ? "Update Soil" : "Save Soil"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW SOIL DETAILS */}
      {selectedSoil && (
        <div
          className="ms-modal-backdrop"
          onClick={() => setSelectedSoil(null)}
        >
          <div
            className="ms-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ms-modal-header">
              <div>
                <span>SOIL INFORMATION</span>
                <h4>{selectedSoil.name}</h4>
              </div>

              <button onClick={() => setSelectedSoil(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {selectedSoil.image && (
              <img
                src={selectedSoil.image}
                alt={selectedSoil.name}
                className="ms-details-image"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}

            <div className="ms-detail-list">
              <div>
                <span>Soil Type</span>
                <strong>{selectedSoil.type}</strong>
              </div>
              <div>
                <span>pH Level</span>
                <strong>{selectedSoil.phLevel}</strong>
              </div>
              <div>
                <span>Texture</span>
                <strong>{selectedSoil.texture}</strong>
              </div>
              <div>
                <span>Drainage</span>
                <strong>{selectedSoil.drainage}</strong>
              </div>
              <div>
                <span>Suitable Crops</span>
                <strong>{selectedSoil.suitableCrops}</strong>
              </div>
              <div className="ms-description-row">
                <span>Nutrients</span>
                <p>{selectedSoil.nutrients}</p>
              </div>
              <div className="ms-description-row">
                <span>Description</span>
                <p>{selectedSoil.description}</p>
              </div>
            </div>

            <button
              className="ms-submit-btn ms-details-close"
              onClick={() => setSelectedSoil(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {soilToDelete && (
        <div className="ms-modal-backdrop">
          <div className="ms-delete-modal">
            <div className="ms-delete-icon">
              <i className="bi bi-trash3"></i>
            </div>

            <h4>Delete Soil Record?</h4>
            <p>
              Are you sure you want to delete{" "}
              <strong>{soilToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="ms-form-actions">
              <button
                className="ms-cancel-btn"
                disabled={deleting}
                onClick={() => setSoilToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="ms-confirm-delete"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Deleting..." : "Delete Soil"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSoils;
