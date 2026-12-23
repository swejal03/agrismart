
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./CropRecommendation.css";

const API_URL = "http://localhost:5000/api/advisory";

const initialForm = {
  soilType: "",
  season: "",
  waterAvailability: "",
  landArea: "",
  location: "",
  preferredCategory: "Any"
};

const soilTypes = [
  "Black",
  "Red",
  "Alluvial",
  "Loamy",
  "Sandy",
  "Clay",
  "Laterite",
  "Other"
];

const seasons = ["Kharif", "Rabi", "Zaid"];

const waterOptions = ["Low", "Medium", "High"];

const categories = [
  "Any",
  "Cereal",
  "Commercial",
  "Pulse",
  "Oilseed",
  "Vegetable",
  "Fruit"
];

const CropRecommendation = () => {
  const { token } = useAuth();

  const [formData, setFormData] = useState(initialForm);
  const [recommendations, setRecommendations] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedAdvisory, setSelectedAdvisory] = useState(null);

  const [activeTab, setActiveTab] = useState("generate");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchHistory = useCallback(async () => {
    if (!token) return;

    try {
      setHistoryLoading(true);

      const response = await axios.get(`${API_URL}/my`, {
        headers
      });

      setHistory(response.data.advisories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load recommendation history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setRecommendations([]);
    setSelectedAdvisory(null);

    const area = Number(formData.landArea);

    if (!Number.isFinite(area) || area < 0.1 || area > 10000) {
      setError("Land area must be between 0.1 and 10000.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        landArea: area
      };

      const response = await axios.post(
        `${API_URL}/generate`,
        payload,
        { headers }
      );

      // Supports the advisory response returned by your backend.
      const advisory =
        response.data.advisory ||
        response.data.data ||
        response.data;

      const cropList =
        advisory.recommendations ||
        response.data.recommendations ||
        [];

      setRecommendations(cropList);
      setSelectedAdvisory(advisory);

      setSuccess(
        response.data.message ||
        "Crop recommendations generated successfully."
      );

      await fetchHistory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to generate crop recommendations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const openHistoryItem = async (advisory) => {
    setSelectedAdvisory(advisory);
    setRecommendations(advisory.recommendations || []);
    setActiveTab("generate");
    setError("");
    setSuccess("");
  };

  const startNewRecommendation = () => {
    setFormData(initialForm);
    setRecommendations([]);
    setSelectedAdvisory(null);
    setError("");
    setSuccess("");
    setActiveTab("generate");
  };

  const getScoreClass = (score) => {
    if (score >= 75) return "score-high";
    if (score >= 50) return "score-medium";
    return "score-low";
  };

  return (
    <div className="crop-recommendation-page">

      {/* Page header */}
      <div className="recommendation-header">
        <div>
          <span className="recommendation-eyebrow">
            <i className="bi bi-stars"></i>
            SMART CROP ADVISORY
          </span>

          <h1>Crop Recommendation</h1>

          <p>
            Discover crops that match your soil, season and
            available water resources.
          </p>
        </div>

        <Link to="/farmer/dashboard" className="recommendation-back-btn">
          <i className="bi bi-arrow-left"></i>
          Dashboard
        </Link>
      </div>

      {/* Tabs */}
      <div className="recommendation-tabs">
        <button
          className={activeTab === "generate" ? "active" : ""}
          onClick={() => setActiveTab("generate")}
        >
          <i className="bi bi-magic"></i>
          Generate Recommendation
        </button>

        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => {
            setActiveTab("history");
            fetchHistory();
          }}
        >
          <i className="bi bi-clock-history"></i>
          My History
          <span>{history.length}</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="recommendation-alert error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
          <button onClick={() => setError("")}>&times;</button>
        </div>
      )}

      {success && activeTab === "generate" && (
        <div className="recommendation-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {success}
          <button onClick={() => setSuccess("")}>&times;</button>
        </div>
      )}

      {/* Generate tab */}
      {activeTab === "generate" && (
        <>
          <div className="recommendation-intro">
            <div className="recommendation-intro-icon">
              <i className="bi bi-flower1"></i>
            </div>

            <div>
              <h2>Find the Right Crop for Your Farm</h2>
              <p>
                Enter your farm conditions. Our rule-based advisory
                system will compare them with available crop data.
              </p>
            </div>
          </div>

          <div className="recommendation-form-card">
            <div className="recommendation-section-heading">
              <div>
                <span>STEP 01</span>
                <h3>Farm Conditions</h3>
                <p>Provide accurate details for better recommendations.</p>
              </div>

              <i className="bi bi-clipboard2-data"></i>
            </div>

            <form onSubmit={handleGenerate}>
              <div className="recommendation-form-grid">

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-layers"></i>
                    Soil Type *
                  </label>

                  <select
                    name="soilType"
                    value={formData.soilType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select soil type</option>
                    {soilTypes.map((soil) => (
                      <option key={soil} value={soil}>{soil}</option>
                    ))}
                  </select>
                </div>

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-calendar3"></i>
                    Growing Season *
                  </label>

                  <select
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select season</option>
                    {seasons.map((season) => (
                      <option key={season} value={season}>{season}</option>
                    ))}
                  </select>
                </div>

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-droplet"></i>
                    Water Availability *
                  </label>

                  <select
                    name="waterAvailability"
                    value={formData.waterAvailability}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select water availability</option>
                    {waterOptions.map((water) => (
                      <option key={water} value={water}>{water}</option>
                    ))}
                  </select>
                </div>

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-bounding-box"></i>
                    Land Area (Acre) *
                  </label>

                  <input
                    type="number"
                    name="landArea"
                    placeholder="Enter land area"
                    min="0.1"
                    max="10000"
                    step="0.01"
                    value={formData.landArea}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-geo-alt"></i>
                    Farm Location *
                  </label>

                  <input
                    type="text"
                    name="location"
                    placeholder="e.g. Kolhapur, Maharashtra"
                    maxLength="100"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="recommendation-field">
                  <label>
                    <i className="bi bi-grid"></i>
                    Preferred Crop Category
                  </label>

                  <select
                    name="preferredCategory"
                    value={formData.preferredCategory}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="recommendation-form-note">
                <i className="bi bi-info-circle-fill"></i>
                <span>
                  Recommendations are based on the crop information
                  and matching rules configured in AgriSmart.
                </span>
              </div>

              <div className="recommendation-form-actions">
                <button
                  type="button"
                  className="recommendation-reset-btn"
                  onClick={startNewRecommendation}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  Reset
                </button>

                <button
                  type="submit"
                  className="recommendation-generate-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span>
                      Generating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-stars"></i>
                      Generate Recommendations
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Recommendation results */}
          {recommendations.length > 0 && (
            <section className="recommendation-results">
              <div className="recommendation-results-heading">
                <div>
                  <span>YOUR RESULTS</span>
                  <h2>Recommended Crops</h2>
                  <p>
                    {recommendations.length} suitable crop
                    {recommendations.length !== 1 ? "s" : ""} found
                    for your farm conditions.
                  </p>
                </div>

                <div className="results-count">
                  <i className="bi bi-check2-circle"></i>
                  {recommendations.length} Results
                </div>
              </div>

              <div className="recommended-crops-grid">
                {recommendations.map((crop, index) => {
                  const score = Number(crop.suitabilityScore) || 0;

                  return (
                    <article
                      className="recommended-crop-card"
                      key={`${crop.cropName}-${index}`}
                    >
                      <div className="recommended-crop-top">
                        <div className="recommended-crop-icon">
                          <i className="bi bi-flower2"></i>
                        </div>

                        <span className={`suitability-badge ${getScoreClass(score)}`}>
                          {score}% Match
                        </span>
                      </div>

                      <span className="recommended-crop-category">
                        {crop.category || "Crop"}
                      </span>

                      <h3>{crop.cropName}</h3>

                      <p className="recommended-crop-reason">
                        {crop.reason || "Matches the selected farm conditions."}
                      </p>

                      <div className="suitability-track">
                        <div
                          className={`suitability-progress ${getScoreClass(score)}`}
                          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                        ></div>
                      </div>

                      <div className="recommended-crop-meta">
                        <div>
                          <i className="bi bi-hourglass-split"></i>
                          <span>Duration</span>
                          <strong>{crop.duration} days</strong>
                        </div>

                        <div>
                          <i className="bi bi-droplet-half"></i>
                          <span>Water Need</span>
                          <strong>{crop.waterRequirement}</strong>
                        </div>
                      </div>

                      {crop.tips?.length > 0 && (
                        <div className="crop-tips">
                          <h4>
                            <i className="bi bi-lightbulb"></i>
                            Cultivation Tips
                          </h4>

                          <ul>
                            {crop.tips.map((tip, tipIndex) => (
                              <li key={tipIndex}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {selectedAdvisory && recommendations.length === 0 && (
            <div className="recommendation-no-results">
              <i className="bi bi-search"></i>
              <h3>No matching crops found</h3>
              <p>
                Try changing your soil, season, water availability
                or preferred category.
              </p>
            </div>
          )}
        </>
      )}

      {/* History tab */}
      {activeTab === "history" && (
        <section className="recommendation-history">
          <div className="recommendation-results-heading">
            <div>
              <span>SAVED RECORDS</span>
              <h2>Recommendation History</h2>
              <p>Review your previously generated crop recommendations.</p>
            </div>
          </div>

          {historyLoading ? (
            <div className="recommendation-loading">
              <div className="spinner-border text-success"></div>
              <p>Loading recommendation history...</p>
            </div>
          ) : history.length > 0 ? (
            <div className="history-list">
              {history.map((item) => (
                <div className="history-card" key={item._id}>
                  <div className="history-card-icon">
                    <i className="bi bi-journal-check"></i>
                  </div>

                  <div className="history-card-info">
                    <h3>
                      {item.location || "Farm location"}
                    </h3>

                    <p>
                      {item.soilType} Soil
                      <span>•</span>
                      {item.season}
                      <span>•</span>
                      {item.waterAvailability} Water
                    </p>

                    <small>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN")
                        : "Date unavailable"}
                      {" · "}
                      {item.recommendations?.length || 0} recommended crops
                    </small>
                  </div>

                  <button
                    className="history-view-btn"
                    onClick={() => openHistoryItem(item)}
                  >
                    View Results
                    <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="recommendation-no-results">
              <i className="bi bi-journal-x"></i>
              <h3>No recommendation history</h3>
              <p>Generate your first crop recommendation to see it here.</p>

              <button
                className="recommendation-generate-btn"
                onClick={() => setActiveTab("generate")}
              >
                Generate Recommendation
              </button>
            </div>
          )}
        </section>
      )}

      <div className="recommendation-footer">
        <i className="bi bi-shield-check"></i>
        Your recommendations are saved securely under your farmer account.
      </div>
    </div>
  );
};

export default CropRecommendation;
