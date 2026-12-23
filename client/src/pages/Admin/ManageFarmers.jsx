
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./ManageFarmers.css";

const API_URL = "http://localhost:5000/api/users/farmers";

const ManageFarmers = () => {
  const { user, token } = useAuth();

  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [farmerToDelete, setFarmerToDelete] = useState(null);

  const [updatingId, setUpdatingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH FARMERS FROM DATABASE
  const fetchFarmers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);

      setFarmers(response.data.farmers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load farmers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchFarmers();
    }
  }, [token]);

  // STATISTICS
  const totalFarmers = farmers.length;

  const activeFarmers = farmers.filter(
    (farmer) => farmer.isActive
  ).length;

  const inactiveFarmers = totalFarmers - activeFarmers;

  // SEARCH AND FILTER
  const filteredFarmers = useMemo(() => {
    return farmers.filter((farmer) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (farmer.name || "").toLowerCase().includes(search) ||
        (farmer.email || "").toLowerCase().includes(search) ||
        (farmer.phone || "").toLowerCase().includes(search) ||
        (farmer.location || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && farmer.isActive) ||
        (statusFilter === "inactive" && !farmer.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [farmers, searchTerm, statusFilter]);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // UPDATE FARMER STATUS
  const toggleStatus = async (farmer) => {
    try {
      setUpdatingId(farmer._id);
      setError("");
      setMessage("");

      const newStatus = !farmer.isActive;

      await axios.patch(
        `${API_URL}/${farmer._id}/status`,
        { isActive: newStatus },
        authConfig
      );

      setFarmers((previous) =>
        previous.map((item) =>
          item._id === farmer._id
            ? { ...item, isActive: newStatus }
            : item
        )
      );

      if (selectedFarmer?._id === farmer._id) {
        setSelectedFarmer((previous) => ({
          ...previous,
          isActive: newStatus,
        }));
      }

      setMessage(
        `Farmer account ${newStatus ? "activated" : "deactivated"} successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update farmer status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // DELETE FARMER
  const deleteFarmer = async () => {
    if (!farmerToDelete) return;

    try {
      setDeleting(true);
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/${farmerToDelete._id}`,
        authConfig
      );

      setFarmers((previous) =>
        previous.filter(
          (farmer) => farmer._id !== farmerToDelete._id
        )
      );

      if (selectedFarmer?._id === farmerToDelete._id) {
        setSelectedFarmer(null);
      }

      setMessage("Farmer deleted successfully.");
      setFarmerToDelete(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete farmer."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="manage-farmers-page">

      {/* HEADER */}
      <header className="mf-header">
        <div>
          <div className="mf-breadcrumb">
            <Link to="/admin/dashboard">Dashboard</Link>
            <i className="bi bi-chevron-right"></i>
            <span>Manage Farmers</span>
          </div>

          <h2>Manage Farmers</h2>
          <p>
            View, monitor and manage registered farmer accounts.
          </p>
        </div>

        <div className="mf-admin-profile">
          <div className="mf-admin-avatar">
            <i className="bi bi-person-fill"></i>
          </div>

          <div>
            <strong>{user?.name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </header>

      {/* ALERT MESSAGES */}
      {message && (
        <div className="alert alert-success d-flex justify-content-between align-items-center">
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
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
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
      <section className="mf-stats-grid">

        <div className="mf-stat-card">
          <div className="mf-stat-icon total">
            <i className="bi bi-people-fill"></i>
          </div>
          <div>
            <span>Total Farmers</span>
            <h3>{loading ? "--" : totalFarmers}</h3>
            <small>Registered accounts</small>
          </div>
        </div>

        <div className="mf-stat-card">
          <div className="mf-stat-icon active">
            <i className="bi bi-person-check-fill"></i>
          </div>
          <div>
            <span>Active Farmers</span>
            <h3>{loading ? "--" : activeFarmers}</h3>
            <small>Currently active</small>
          </div>
        </div>

        <div className="mf-stat-card">
          <div className="mf-stat-icon inactive">
            <i className="bi bi-person-x-fill"></i>
          </div>
          <div>
            <span>Inactive Farmers</span>
            <h3>{loading ? "--" : inactiveFarmers}</h3>
            <small>Deactivated accounts</small>
          </div>
        </div>

        <div className="mf-stat-card">
          <div className="mf-stat-icon growth">
            <i className="bi bi-database-check"></i>
          </div>
          <div>
            <span>Database Records</span>
            <h3>{loading ? "--" : "Live"}</h3>
            <small>MongoDB connected data</small>
          </div>
        </div>

      </section>

      {/* FARMERS TABLE */}
      <section className="mf-table-section">

        <div className="mf-table-heading">
          <div>
            <h4>Registered Farmers</h4>
            <p>
              Farmer records retrieved from your database.
            </p>
          </div>

          <div className="d-flex gap-2 align-items-center">
            <span className="mf-record-count">
              {loading ? "Loading..." : `${filteredFarmers.length} Records`}
            </span>

            <button
              className="btn btn-outline-success btn-sm"
              onClick={fetchFarmers}
              disabled={loading}
              title="Refresh farmers"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="mf-filters">

          <div className="mf-search">
            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search by name, email, phone or location..."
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mf-status-filter"
          >
            <option value="all">All Farmers</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

        </div>

        {/* TABLE */}
        <div className="table-responsive">

          <table className="table mf-table align-middle">

            <thead>
              <tr>
                <th>FARMER</th>
                <th>CONTACT</th>
                <th>LOCATION</th>
                <th>FARM SIZE</th>
                <th>JOINED DATE</th>
                <th>STATUS</th>
                <th className="text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="mf-empty-state">
                      <div className="spinner-border text-success"></div>
                      <h5>Loading Farmers...</h5>
                      <p>Fetching records from MongoDB.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredFarmers.length > 0 ? (

                filteredFarmers.map((farmer) => (

                  <tr key={farmer._id}>

                    <td>
                      <div className="mf-farmer-info">
                        <div className="mf-farmer-avatar">
                          {(farmer.name || "F").charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{farmer.name || "Unnamed Farmer"}</strong>
                          <small>Farmer Account</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="mf-contact-info">
                        <span>{farmer.email || "No email"}</span>
                        <small>{farmer.phone || "No phone number"}</small>
                      </div>
                    </td>

                    <td>
                      <span className="mf-location">
                        <i className="bi bi-geo-alt"></i>
                        {farmer.location || "Not provided"}
                      </span>
                    </td>

                    <td>
                      {farmer.farmSize
                        ? `${farmer.farmSize} Acres`
                        : "Not provided"}
                    </td>

                    <td>{formatDate(farmer.joinedDate)}</td>

                    <td>
                      <span
                        className={`mf-status ${
                          farmer.isActive
                            ? "status-active"
                            : "status-inactive"
                        }`}
                      >
                        <span></span>
                        {farmer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="mf-actions">

                        <button
                          className="mf-action-btn view"
                          title="View Details"
                          onClick={() => setSelectedFarmer(farmer)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>

                        <button
                          className={`mf-action-btn ${
                            farmer.isActive ? "deactivate" : "activate"
                          }`}
                          title={
                            farmer.isActive ? "Deactivate" : "Activate"
                          }
                          disabled={updatingId === farmer._id}
                          onClick={() => toggleStatus(farmer)}
                        >
                          {updatingId === farmer._id ? (
                            <span className="spinner-border spinner-border-sm"></span>
                          ) : (
                            <i
                              className={`bi ${
                                farmer.isActive
                                  ? "bi-person-dash"
                                  : "bi-person-check"
                              }`}
                            ></i>
                          )}
                        </button>

                        <button
                          className="mf-action-btn delete"
                          title="Delete Farmer"
                          onClick={() => setFarmerToDelete(farmer)}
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
                    <div className="mf-empty-state">
                      <i className="bi bi-people"></i>
                      <h5>No Farmers Found</h5>
                      <p>
                        {farmers.length === 0
                          ? "No farmer accounts are registered yet."
                          : "Try changing your search or status filter."}
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>
      </section>

      {/* FARMER DETAILS MODAL */}
      {selectedFarmer && (

        <div
          className="mf-modal-backdrop"
          onClick={() => setSelectedFarmer(null)}
        >
          <div
            className="mf-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mf-modal-header">
              <h4>Farmer Details</h4>

              <button onClick={() => setSelectedFarmer(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="mf-profile-summary">

              <div className="mf-profile-avatar">
                {(selectedFarmer.name || "F").charAt(0).toUpperCase()}
              </div>

              <h5>{selectedFarmer.name}</h5>
              <span>Registered Farmer</span>

            </div>

            <div className="mf-detail-list">

              <div>
                <span>Email Address</span>
                <strong>{selectedFarmer.email || "Not provided"}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{selectedFarmer.phone || "Not provided"}</strong>
              </div>

              <div>
                <span>Location</span>
                <strong>{selectedFarmer.location || "Not provided"}</strong>
              </div>

              <div>
                <span>Farm Size</span>
                <strong>
                  {selectedFarmer.farmSize
                    ? `${selectedFarmer.farmSize} Acres`
                    : "Not provided"}
                </strong>
              </div>

              <div>
                <span>Joined Date</span>
                <strong>{formatDate(selectedFarmer.joinedDate)}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>
                  {selectedFarmer.isActive ? "Active" : "Inactive"}
                </strong>
              </div>

            </div>

            <button
              className="mf-modal-close"
              onClick={() => setSelectedFarmer(null)}
            >
              Close Details
            </button>

          </div>
        </div>

      )}

      {/* DELETE CONFIRMATION MODAL */}
      {farmerToDelete && (

        <div className="mf-modal-backdrop">

          <div className="mf-delete-modal">

            <div className="mf-delete-icon">
              <i className="bi bi-trash3"></i>
            </div>

            <h4>Delete Farmer?</h4>

            <p>
              Are you sure you want to delete{" "}
              <strong>{farmerToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="mf-delete-actions">

              <button
                className="mf-cancel-btn"
                disabled={deleting}
                onClick={() => setFarmerToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="mf-confirm-delete"
                disabled={deleting}
                onClick={deleteFarmer}
              >
                {deleting ? "Deleting..." : "Delete Farmer"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default ManageFarmers;
