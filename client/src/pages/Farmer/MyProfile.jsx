
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import { Link } from "react-router-dom";
import "./MyProfile.css";

const API_URL = "http://localhost:5000/api/profile";

const MyProfile = () => {
  const { user, token } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // Fetch profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, authConfig);

      setProfile({
        name: response.data.user.name || "",
        email: response.data.user.email || "",
        phone: response.data.user.phone || ""
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
      setError("Please log in to view your profile.");
    }
  }, [token]);

  // Input handling
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!profile.name.trim() || !profile.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.put(
        API_URL,
        {
          name: profile.name,
          email: profile.email,
          phone: profile.phone
        },
        authConfig
      );

      setProfile({
        name: response.data.user.name || "",
        email: response.data.user.email || "",
        phone: response.data.user.phone || ""
      });

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setSuccess("");
    fetchProfile();
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner-border text-success"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="my-profile-page">

      {/* Header */}
      <div className="profile-page-header">
        <div>
          <span className="profile-eyebrow">
            AGRISMART / ACCOUNT
          </span>

          <h2>My Profile</h2>

          <p>
            Manage your personal information and account details.
          </p>
        </div>

        <Link
          to="/farmer/dashboard"
          className="profile-back-btn"
        >
          <i className="bi bi-arrow-left"></i>
          Back to Dashboard
        </Link>
      </div>

      {/* Alerts */}
      {error && (
        <div className="profile-alert profile-alert-error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="profile-alert profile-alert-success">
          <i className="bi bi-check-circle"></i>
          {success}
        </div>
      )}

      <div className="profile-layout">

        {/* Profile Summary */}
        <div className="profile-summary-card">

          <div className="profile-avatar">
            <i className="bi bi-person-fill"></i>
          </div>

          <h3>{profile.name || user?.name || "Farmer"}</h3>

          <p>{profile.email}</p>

          <span className="profile-role">
            <i className="bi bi-patch-check-fill"></i>
            Farmer Account
          </span>

          <div className="profile-summary-divider"></div>

          <div className="profile-summary-info">
            <div>
              <i className="bi bi-envelope"></i>
              <span>Email Address</span>
            </div>
            <strong>{profile.email || "Not provided"}</strong>
          </div>

          <div className="profile-summary-info">
            <div>
              <i className="bi bi-telephone"></i>
              <span>Phone Number</span>
            </div>
            <strong>{profile.phone || "Not provided"}</strong>
          </div>

          <div className="profile-security-note">
            <i className="bi bi-shield-lock"></i>
            <p>
              Your account information is protected.
            </p>
          </div>

        </div>

        {/* Profile Form */}
        <div className="profile-form-card">

          <div className="profile-form-heading">
            <div>
              <h4>Personal Information</h4>
              <p>Update your personal account details.</p>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={() => {
                  setEditing(true);
                  setError("");
                  setSuccess("");
                }}
              >
                <i className="bi bi-pencil-square"></i>
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>

            <div className="profile-form-group">
              <label htmlFor="profileName">
                Full Name <span>*</span>
              </label>

              <div className="profile-input-wrapper">
                <i className="bi bi-person"></i>

                <input
                  id="profileName"
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  minLength="2"
                  maxLength="50"
                  required
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="profile-form-group">
              <label htmlFor="profileEmail">
                Email Address <span>*</span>
              </label>

              <div className="profile-input-wrapper">
                <i className="bi bi-envelope"></i>

                <input
                  id="profileEmail"
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="profile-form-group">
              <label htmlFor="profilePhone">
                Phone Number
              </label>

              <div className="profile-input-wrapper">
                <i className="bi bi-telephone"></i>

                <input
                  id="profilePhone"
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  maxLength="16"
                  disabled={!editing}
                />
              </div>
            </div>

            <div className="profile-form-group">
              <label>Account Role</label>

              <div className="profile-input-wrapper">
                <i className="bi bi-person-badge"></i>

                <input
                  type="text"
                  value="Farmer"
                  disabled
                />
              </div>

              <small>
                Your account role cannot be changed from this page.
              </small>
            </div>

            {editing && (
              <div className="profile-form-actions">

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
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
                      Save Changes
                    </>
                  )}
                </button>

              </div>
            )}

          </form>

        </div>
      </div>
    </div>
  );
};

export default MyProfile;
