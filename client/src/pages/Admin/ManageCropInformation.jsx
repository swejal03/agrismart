
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./ManageCropInformation.css";

const API_URL = "http://localhost:5000/api/crop-information";

const emptyForm = {
  cropName: "",
  scientificName: "",
  category: "Cereal",
  season: "Kharif",
  duration: "",
  description: "",
  soilTypes: "",
  soilPH: "",
  temperature: "",
  rainfall: "",
  waterRequirement: "Medium",
  irrigation: "",
  sowingMethod: "",
  fertilizer: "",
  harvesting: "",
  farmingTips: "",
  image: ""
};

const categories = [
  "Cereal",
  "Pulse",
  "Oilseed",
  "Commercial",
  "Vegetable",
  "Fruit",
  "Other"
];

const seasons = [
  "Kharif",
  "Rabi",
  "Zaid",
  "Year-round",
  "Multiple seasons"
];

const ManageCropInformation = () => {
  const { token } = useAuth();

  const [crops, setCrops] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const headers = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const fetchCrops = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, { headers });
      setCrops(response.data.crops || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load crop information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchCrops();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.cropName.trim() || !form.description.trim() || !form.duration) {
      setError("Please complete all required fields.");
      return;
    }

    const payload = {
      ...form,
      cropName: form.cropName.trim(),
      duration: Number(form.duration),
      soilTypes: form.soilTypes
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      farmingTips: form.farmingTips
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
    };

    if (!Number.isInteger(payload.duration) || payload.duration < 1) {
      setError("Duration must be a whole number of days.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload, { headers });
        setSuccess("Crop information updated successfully.");
      } else {
        await axios.post(API_URL, payload, { headers });
        setSuccess("New crop information added successfully.");
      }

      resetForm();
      await fetchCrops();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save crop information."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (crop) => {
    setEditingId(crop._id);

    setForm({
      cropName: crop.cropName || "",
      scientificName: crop.scientificName || "",
      category: crop.category || "Cereal",
      season: crop.season || "Kharif",
      duration: crop.duration || "",
      description: crop.description || "",
      soilTypes: (crop.soilTypes || []).join(", "),
      soilPH: crop.soilPH || "",
      temperature: crop.temperature || "",
      rainfall: crop.rainfall || "",
      waterRequirement: crop.waterRequirement || "Medium",
      irrigation: crop.irrigation || "",
      sowingMethod: crop.sowingMethod || "",
      fertilizer: crop.fertilizer || "",
      harvesting: crop.harvesting || "",
      farmingTips: (crop.farmingTips || []).join("\n"),
      image: crop.image || ""
    });

    setSuccess("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop information?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(`${API_URL}/${id}`, { headers });

      setSuccess("Crop information deleted successfully.");
      if (editingId === id) resetForm();

      await fetchCrops();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete crop information."
      );
    }
  };

  const filteredCrops = crops.filter((crop) => {
    const matchesSearch =
      crop.cropName?.toLowerCase().includes(search.toLowerCase()) ||
      crop.scientificName?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || crop.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="manage-crop-info-page">
      <div className="crop-admin-topbar">
        <div>
          <span className="crop-admin-breadcrumb">
            <Link to="/admin/dashboard">Dashboard</Link> / Crop Information
          </span>
          <h1>Manage Crop Information</h1>
          <p>Add, update and maintain the crop knowledge library.</p>
        </div>

        <Link to="/admin/dashboard" className="crop-admin-back">
          <i className="bi bi-arrow-left"></i> Dashboard
        </Link>
      </div>

      <div className="crop-admin-summary">
        <div className="crop-admin-summary-icon">
          <i className="bi bi-journal-richtext"></i>
        </div>
        <div>
          <span>Total Crop Records</span>
          <strong>{crops.length}</strong>
        </div>
      </div>

      {error && (
        <div className="crop-admin-alert error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="crop-admin-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {success}
        </div>
      )}

      <section className="crop-admin-form-card">
        <div className="crop-admin-section-heading">
          <div className="crop-admin-heading-icon">
            <i className={`bi ${editingId ? "bi-pencil-square" : "bi-plus-circle-fill"}`}></i>
          </div>
          <div>
            <h2>{editingId ? "Update Crop Details" : "Add New Crop Details"}</h2>
            <p>Enter accurate agricultural information for farmers.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <h3 className="crop-admin-form-label">Basic Information</h3>

          <div className="crop-admin-form-grid">
            <div className="crop-admin-field">
              <label>Crop Name *</label>
              <input
                name="cropName"
                value={form.cropName}
                onChange={handleChange}
                placeholder="e.g. Wheat"
                required
              />
            </div>

            <div className="crop-admin-field">
              <label>Scientific Name</label>
              <input
                name="scientificName"
                value={form.scientificName}
                onChange={handleChange}
                placeholder="e.g. Triticum aestivum"
              />
            </div>

            <div className="crop-admin-field">
              <label>Category *</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="crop-admin-field">
              <label>Growing Season *</label>
              <select name="season" value={form.season} onChange={handleChange}>
                {seasons.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="crop-admin-field">
              <label>Crop Duration (Days) *</label>
              <input
                type="number"
                name="duration"
                min="1"
                value={form.duration}
                onChange={handleChange}
                placeholder="e.g. 120"
                required
              />
            </div>

            <div className="crop-admin-field">
              <label>Water Requirement *</label>
              <select
                name="waterRequirement"
                value={form.waterRequirement}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="crop-admin-field full">
              <label>Crop Description *</label>
              <textarea
                name="description"
                rows="3"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a brief introduction about this crop..."
                required
              />
            </div>
          </div>

          <h3 className="crop-admin-form-label">Growing Conditions</h3>

          <div className="crop-admin-form-grid">
            <div className="crop-admin-field">
              <label>Suitable Soil Types</label>
              <input
                name="soilTypes"
                value={form.soilTypes}
                onChange={handleChange}
                placeholder="Black, Loamy, Alluvial"
              />
              <small>Separate multiple soil types with commas.</small>
            </div>

            <div className="crop-admin-field">
              <label>Suitable Soil pH</label>
              <input
                name="soilPH"
                value={form.soilPH}
                onChange={handleChange}
                placeholder="e.g. 6.0 - 7.5"
              />
            </div>

            <div className="crop-admin-field">
              <label>Temperature</label>
              <input
                name="temperature"
                value={form.temperature}
                onChange={handleChange}
                placeholder="e.g. 15°C - 25°C"
              />
            </div>

            <div className="crop-admin-field">
              <label>Rainfall</label>
              <input
                name="rainfall"
                value={form.rainfall}
                onChange={handleChange}
                placeholder="e.g. 500 - 750 mm"
              />
            </div>

            <div className="crop-admin-field full">
              <label>Irrigation Requirements</label>
              <textarea
                name="irrigation"
                rows="2"
                value={form.irrigation}
                onChange={handleChange}
                placeholder="Describe irrigation requirements..."
              />
            </div>
          </div>

          <h3 className="crop-admin-form-label">Cultivation Details</h3>

          <div className="crop-admin-form-grid">
            <div className="crop-admin-field">
              <label>Sowing Method</label>
              <textarea
                name="sowingMethod"
                rows="3"
                value={form.sowingMethod}
                onChange={handleChange}
                placeholder="Describe sowing method..."
              />
            </div>

            <div className="crop-admin-field">
              <label>Fertilizer Requirements</label>
              <textarea
                name="fertilizer"
                rows="3"
                value={form.fertilizer}
                onChange={handleChange}
                placeholder="Describe fertilizer requirements..."
              />
            </div>

            <div className="crop-admin-field">
              <label>Harvesting Information</label>
              <textarea
                name="harvesting"
                rows="3"
                value={form.harvesting}
                onChange={handleChange}
                placeholder="Describe harvesting process..."
              />
            </div>

            <div className="crop-admin-field">
              <label>Farming Tips</label>
              <textarea
                name="farmingTips"
                rows="3"
                value={form.farmingTips}
                onChange={handleChange}
                placeholder={"Enter one tip per line"}
              />
            </div>

            <div className="crop-admin-field full">
              <label>Crop Image URL (Optional)</label>
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/crop-image.jpg"
              />
            </div>
          </div>

          <div className="crop-admin-form-actions">
            <button type="submit" disabled={saving}>
              <i className={`bi ${saving ? "bi-hourglass-split" : editingId ? "bi-check2-circle" : "bi-plus-circle"}`}></i>
              {saving ? "Saving..." : editingId ? "Update Crop" : "Add Crop Information"}
            </button>

            {editingId && (
              <button type="button" className="crop-admin-cancel" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="crop-admin-list-card">
        <div className="crop-admin-list-heading">
          <div>
            <h2>Crop Information Records</h2>
            <p>View and manage all saved crop details.</p>
          </div>
          <span>{filteredCrops.length} Records</span>
        </div>

        <div className="crop-admin-filters">
          <div className="crop-admin-search">
            <i className="bi bi-search"></i>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crop name..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <button type="button" onClick={fetchCrops} className="crop-admin-refresh">
            <i className="bi bi-arrow-clockwise"></i> Refresh
          </button>
        </div>

        {loading ? (
          <div className="crop-admin-empty">
            <div className="spinner-border text-success"></div>
            <p>Loading crop records...</p>
          </div>
        ) : filteredCrops.length === 0 ? (
          <div className="crop-admin-empty">
            <i className="bi bi-journal-x"></i>
            <h3>No crop records found</h3>
            <p>Add crop information using the form above.</p>
          </div>
        ) : (
          <div className="crop-admin-table-wrap">
            <table className="crop-admin-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Category</th>
                  <th>Season</th>
                  <th>Duration</th>
                  <th>Water</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrops.map((crop) => (
                  <tr key={crop._id}>
                    <td>
                      <div className="crop-admin-name">
                        <div className="crop-admin-table-icon">
                          <i className="bi bi-flower1"></i>
                        </div>
                        <div>
                          <strong>{crop.cropName}</strong>
                          <small>{crop.scientificName || "Scientific name not added"}</small>
                        </div>
                      </div>
                    </td>
                    <td><span className="crop-admin-chip">{crop.category}</span></td>
                    <td>{crop.season}</td>
                    <td>{crop.duration} days</td>
                    <td>{crop.waterRequirement}</td>
                    <td>
                      <div className="crop-admin-actions">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(crop)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className="delete"
                          onClick={() => handleDelete(crop._id)}
                        >
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default ManageCropInformation;
