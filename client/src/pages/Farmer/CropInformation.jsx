
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./CropInformation.css";

const API_URL = "http://localhost:5000/api/crop-information";

const CropInformation = () => {
  const { token } = useAuth();

  const [crops, setCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [season, setSeason] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        setLoading(true);
        const response = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCrops(response.data.crops || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load crop information. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchCrops();
  }, [token]);

  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const matchesSearch =
        crop.cropName?.toLowerCase().includes(search.toLowerCase()) ||
        crop.scientificName?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || crop.category === category;

      const matchesSeason =
        season === "All" || crop.season === season;

      return matchesSearch && matchesCategory && matchesSeason;
    });
  }, [crops, search, category, season]);

  const closeDetails = () => setSelectedCrop(null);

  return (
    <div className="crop-info-page">
      <div className="crop-info-hero">
        <div>
          <span className="crop-info-eyebrow">
            <i className="bi bi-flower1 me-2"></i>
            AGRISMART KNOWLEDGE CENTRE
          </span>
          <h1>Crop Information</h1>
          <p>
            Explore crop details, soil requirements, irrigation methods
            and cultivation practices to make informed farming decisions.
          </p>
        </div>

        <div className="crop-info-hero-icon">
          <i className="bi bi-tree"></i>
        </div>
      </div>

      <div className="crop-info-toolbar">
        <div className="crop-info-search">
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Search crop name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <i className="bi bi-x-lg"></i>
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          <option value="Cereal">Cereal</option>
          <option value="Pulse">Pulse</option>
          <option value="Oilseed">Oilseed</option>
          <option value="Commercial">Commercial</option>
          <option value="Vegetable">Vegetable</option>
          <option value="Fruit">Fruit</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          aria-label="Filter by season"
        >
          <option value="All">All Seasons</option>
          <option value="Kharif">Kharif</option>
          <option value="Rabi">Rabi</option>
          <option value="Zaid">Zaid</option>
          <option value="Year-round">Year-round</option>
          <option value="Multiple seasons">Multiple seasons</option>
        </select>
      </div>

      <div className="crop-info-count">
        <div>
          <h3>Explore Crops</h3>
          <p>Find cultivation guidance for different crops.</p>
        </div>
        <span>{filteredCrops.length} crops found</span>
      </div>

      {loading && (
        <div className="crop-info-state">
          <div className="spinner-border text-success"></div>
          <p>Loading crop information...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && filteredCrops.length === 0 && (
        <div className="crop-info-empty">
          <i className="bi bi-search"></i>
          <h4>No crops found</h4>
          <p>Try changing your search or filters.</p>
          <button
            className="btn btn-success"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setSeason("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="crop-info-grid">
          {filteredCrops.map((crop) => (
            <article className="crop-info-card" key={crop._id}>
              <div className="crop-info-card-image">
                {crop.image ? (
                  <img src={crop.image} alt={crop.cropName} />
                ) : (
                  <div className="crop-info-image-placeholder">
                    <i className="bi bi-flower2"></i>
                  </div>
                )}
                <span className="crop-info-category">
                  {crop.category}
                </span>
              </div>

              <div className="crop-info-card-body">
                <div className="crop-info-season">
                  <i className="bi bi-calendar3"></i>
                  {crop.season}
                </div>

                <h4>{crop.cropName}</h4>

                {crop.scientificName && (
                  <p className="crop-info-scientific">
                    {crop.scientificName}
                  </p>
                )}

                <p className="crop-info-description">
                  {crop.description}
                </p>

                <div className="crop-info-mini-details">
                  <span>
                    <i className="bi bi-hourglass-split"></i>
                    {crop.duration}
                  </span>
                  <span>
                    <i className="bi bi-droplet"></i>
                    {crop.waterRequirement} Water
                  </span>
                </div>

                <button
                  className="crop-info-view-btn"
                  onClick={() => setSelectedCrop(crop)}
                >
                  View Crop Details
                  <i className="bi bi-arrow-right"></i>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedCrop && (
        <div className="crop-info-modal-backdrop" onClick={closeDetails}>
          <section
            className="crop-info-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCrop.cropName} details`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="crop-info-modal-close"
              onClick={closeDetails}
              aria-label="Close details"
            >
              <i className="bi bi-x-lg"></i>
            </button>

            <div className="crop-info-detail-banner">
              {selectedCrop.image && (
                <img src={selectedCrop.image} alt={selectedCrop.cropName} />
              )}
              <div>
                <span>{selectedCrop.category}</span>
                <h2>{selectedCrop.cropName}</h2>
                {selectedCrop.scientificName && (
                  <p>{selectedCrop.scientificName}</p>
                )}
              </div>
            </div>

            <div className="crop-info-detail-content">
              <p className="crop-info-detail-description">
                {selectedCrop.description}
              </p>

              <div className="crop-info-detail-grid">
                <Detail label="Growing Season" value={selectedCrop.season} icon="bi-calendar3" />
                <Detail label="Crop Duration" value={selectedCrop.duration} icon="bi-hourglass-split" />
                <Detail label="Water Requirement" value={selectedCrop.waterRequirement} icon="bi-droplet" />
                <Detail label="Suitable Soil" value={selectedCrop.soilTypes?.join(", ")} icon="bi-layers" />
                <Detail label="Soil pH" value={selectedCrop.soilPH} icon="bi-activity" />
                <Detail label="Temperature" value={selectedCrop.temperature} icon="bi-thermometer-half" />
                <Detail label="Rainfall" value={selectedCrop.rainfall} icon="bi-cloud-rain" />
              </div>

              <InfoSection title="Irrigation Requirements" text={selectedCrop.irrigation} />
              <InfoSection title="Sowing Method" text={selectedCrop.sowingMethod} />
              <InfoSection title="Fertilizer Requirements" text={selectedCrop.fertilizer} />
              <InfoSection title="Harvesting" text={selectedCrop.harvesting} />

              {selectedCrop.farmingTips?.length > 0 && (
                <div className="crop-info-tips">
                  <h4><i className="bi bi-lightbulb me-2"></i>Farming Tips</h4>
                  <ul>
                    {selectedCrop.farmingTips.map((tip, index) => (
                      <li key={index}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

const Detail = ({ label, value, icon }) => {
  if (!value) return null;

  return (
    <div className="crop-info-detail-item">
      <i className={`bi ${icon}`}></i>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
};

const InfoSection = ({ title, text }) => {
  if (!text) return null;

  return (
    <div className="crop-info-text-section">
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  );
};

export default CropInformation;
