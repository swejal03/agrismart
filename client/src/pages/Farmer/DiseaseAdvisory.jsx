
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./DiseaseAdvisory.css";

const API_URL = "http://localhost:5000/api/diseases";

const DiseaseAdvisory = () => {
  const { token } = useAuth();

  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [crop, setCrop] = useState("All");
  const [selectedDisease, setSelectedDisease] = useState(null);

  const fetchDiseases = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setDiseases(response.data.diseases || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load disease information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDiseases();
    } else {
      setLoading(false);
      setError("Please log in to view disease advisory.");
    }
  }, [token]);

  const cropOptions = useMemo(() => {
    const allCrops = diseases.flatMap(
      (disease) => disease.affectedCrops || []
    );

    return [...new Set(allCrops)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [diseases]);

  const filteredDiseases = useMemo(() => {
    return diseases.filter((disease) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        disease.name?.toLowerCase().includes(searchText) ||
        disease.description?.toLowerCase().includes(searchText) ||
        (disease.affectedCrops || []).some((item) =>
          item.toLowerCase().includes(searchText)
        ) ||
        (disease.symptoms || []).some((item) =>
          item.toLowerCase().includes(searchText)
        );

      const matchesSeverity =
        severity === "All" || disease.severity === severity;

      const matchesCrop =
        crop === "All" ||
        (disease.affectedCrops || []).includes(crop);

      return matchesSearch && matchesSeverity && matchesCrop;
    });
  }, [diseases, search, severity, crop]);

  const getSeverityClass = (value) => {
    switch (value) {
      case "High":
        return "disease-severity-high";
      case "Moderate":
        return "disease-severity-moderate";
      case "Low":
        return "disease-severity-low";
      default:
        return "disease-severity-moderate";
    }
  };

  const closeModal = () => setSelectedDisease(null);

  return (
    <div className="farmer-disease-page">

      {/* Header */}
      <div className="disease-page-header">
        <div>
          <span className="disease-eyebrow">
            <i className="bi bi-shield-check"></i>
            SMART FARMING HEALTH CENTER
          </span>

          <h2>Disease Advisory</h2>

          <p>
            Identify common crop diseases, understand their symptoms
            and learn preventive measures for healthier crops.
          </p>
        </div>

        <div className="disease-header-icon">
          <i className="bi bi-heart-pulse"></i>
        </div>
      </div>

      {/* Summary */}
      <div className="disease-summary">
        <div className="disease-summary-icon">
          <i className="bi bi-journal-medical"></i>
        </div>

        <div>
          <span>Total Disease Records</span>
          <h3>{diseases.length}</h3>
        </div>

        <div className="disease-summary-note">
          <i className="bi bi-info-circle"></i>
          Information published by your AgriSmart administrator.
        </div>
      </div>

      {/* Filters */}
      <div className="disease-filter-panel">
        <div className="disease-search-box">
          <i className="bi bi-search"></i>

          <input
            type="text"
            placeholder="Search disease, crop or symptom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="All">All Severity Levels</option>
          <option value="Low">Low Severity</option>
          <option value="Moderate">Moderate Severity</option>
          <option value="High">High Severity</option>
        </select>

        <select
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        >
          <option value="All">All Crops</option>

          {cropOptions.map((item) => (
            <option value={item} key={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="disease-refresh-btn"
          onClick={fetchDiseases}
          disabled={loading}
          title="Refresh disease information"
        >
          <i className="bi bi-arrow-clockwise"></i>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="disease-error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
          <button type="button" onClick={fetchDiseases}>
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="disease-loading">
          <div className="spinner-border text-success"></div>
          <p>Loading crop disease information...</p>
        </div>
      )}

      {/* Disease Cards */}
      {!loading && !error && (
        <>
          <div className="disease-results-heading">
            <div>
              <h4>Available Disease Information</h4>
              <p>
                Showing {filteredDiseases.length} of {diseases.length} records
              </p>
            </div>
          </div>

          {filteredDiseases.length === 0 ? (
            <div className="disease-empty">
              <i className="bi bi-search"></i>
              <h4>No Disease Information Found</h4>
              <p>
                No matching disease records were found. Try another
                search or change your filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSeverity("All");
                  setCrop("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="disease-card-grid">
              {filteredDiseases.map((disease) => (
                <article
                  className="farmer-disease-card"
                  key={disease._id}
                >
                  <div className="disease-card-image">
                    {disease.image ? (
                      <img
                        src={disease.image}
                        alt={disease.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextElementSibling.style.display =
                            "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className="disease-image-placeholder"
                      style={{
                        display: disease.image ? "none" : "flex"
                      }}
                    >
                      <i className="bi bi-flower2"></i>
                      <span>Crop Disease</span>
                    </div>

                    <span
                      className={`disease-severity ${getSeverityClass(
                        disease.severity
                      )}`}
                    >
                      {disease.severity || "Moderate"} Severity
                    </span>
                  </div>

                  <div className="disease-card-body">
                    <h5>{disease.name}</h5>

                    <div className="disease-crop-tags">
                      {(disease.affectedCrops || []).slice(0, 3).map(
                        (item, index) => (
                          <span key={`${item}-${index}`}>{item}</span>
                        )
                      )}

                      {disease.affectedCrops?.length > 3 && (
                        <span>
                          +{disease.affectedCrops.length - 3} more
                        </span>
                      )}
                    </div>

                    <p className="disease-card-description">
                      {disease.description ||
                        "Read the disease symptoms and recommended preventive measures."}
                    </p>

                    <div className="disease-card-symptoms">
                      <strong>
                        <i className="bi bi-activity"></i>
                        Common Symptoms
                      </strong>

                      <p>
                        {(disease.symptoms || []).slice(0, 2).join(", ") ||
                          "No symptoms added yet."}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="disease-details-btn"
                      onClick={() => setSelectedDisease(disease)}
                    >
                      View Full Advisory
                      <i className="bi bi-arrow-right"></i>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {selectedDisease && (
        <div
          className="disease-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="disease-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="disease-modal-header">
              <div>
                <span>COMPLETE DISEASE ADVISORY</span>
                <h3>{selectedDisease.name}</h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="disease-modal-content">

              {selectedDisease.image && (
                <img
                  className="disease-modal-image"
                  src={selectedDisease.image}
                  alt={selectedDisease.name}
                />
              )}

              <div className="disease-modal-severity">
                <span>Severity Level</span>
                <strong
                  className={getSeverityClass(selectedDisease.severity)}
                >
                  {selectedDisease.severity || "Moderate"}
                </strong>
              </div>

              {selectedDisease.description && (
                <section className="disease-detail-section">
                  <h5>
                    <i className="bi bi-card-text"></i>
                    Description
                  </h5>
                  <p>{selectedDisease.description}</p>
                </section>
              )}

              <section className="disease-detail-section">
                <h5>
                  <i className="bi bi-flower1"></i>
                  Affected Crops
                </h5>
                <div className="disease-detail-tags">
                  {(selectedDisease.affectedCrops || []).length ? (
                    selectedDisease.affectedCrops.map((item, index) => (
                      <span key={`${item}-${index}`}>{item}</span>
                    ))
                  ) : (
                    <p>No affected crops specified.</p>
                  )}
                </div>
              </section>

              <section className="disease-detail-section">
                <h5>
                  <i className="bi bi-activity"></i>
                  Symptoms
                </h5>
                {selectedDisease.symptoms?.length ? (
                  <ul>
                    {selectedDisease.symptoms.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No symptoms specified.</p>
                )}
              </section>

              <section className="disease-detail-section">
                <h5>
                  <i className="bi bi-exclamation-triangle"></i>
                  Causes
                </h5>
                {selectedDisease.causes?.length ? (
                  <ul>
                    {selectedDisease.causes.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No causes specified.</p>
                )}
              </section>

              <section className="disease-detail-section prevention-section">
                <h5>
                  <i className="bi bi-shield-check"></i>
                  Prevention Methods
                </h5>
                {selectedDisease.prevention?.length ? (
                  <ul>
                    {selectedDisease.prevention.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No prevention information specified.</p>
                )}
              </section>

              <section className="disease-detail-section treatment-section">
                <h5>
                  <i className="bi bi-clipboard2-pulse"></i>
                  Treatment
                </h5>
                <p>
                  {selectedDisease.treatment ||
                    "No treatment information available."}
                </p>
              </section>

              <div className="disease-advisory-disclaimer">
                <i className="bi bi-info-circle-fill"></i>
                <p>
                  This information is for general guidance. Confirm the
                  disease with a qualified agricultural expert or local
                  agricultural officer before applying any treatment.
                  Follow product labels and local agricultural guidance.
                </p>
              </div>
            </div>

            <div className="disease-modal-footer">
              <button type="button" onClick={closeModal}>
                Close Advisory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseAdvisory;
