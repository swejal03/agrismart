
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import "./Login.css";

const API_URL = "http://localhost:5000/api/auth";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setServerError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await axios.post(`${API_URL}/login`, {
        email: formData.email.trim(),
        password: formData.password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid response received from server.");
      }

      // AuthContext expects user first and token second.
      login(user, token, rememberMe);

      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/farmer/dashboard", { replace: true });
      }
    } catch (error) {
      console.error("Login Error:", error);

      setServerError(
        error.response?.data?.message ||
          error.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agri-login-page">
      <div className="login-container">

        {/* LEFT VISUAL PANEL */}
        <div className="login-visual-panel">
          <div className="login-visual-overlay"></div>

          <Link to="/" className="login-brand">
            <span className="login-brand-icon">
              <i className="bi bi-flower1"></i>
            </span>
            AgriSmart
          </Link>

          <div className="login-visual-content">
            <span className="login-welcome-tag">
              <i className="bi bi-stars"></i>
              SMART FARMING STARTS HERE
            </span>

            <h1>
              Welcome Back
              <span>to AgriSmart</span>
            </h1>

            <p>
              Smart farming starts with the right knowledge.
              Login to manage your farm and explore smarter
              agricultural solutions.
            </p>

            <div className="login-feature-list">
              <div className="login-feature-item">
                <span>
                  <i className="bi bi-flower2"></i>
                </span>
                <div>
                  <strong>Smart Crop Recommendations</strong>
                  <small>Make informed crop selection decisions.</small>
                </div>
              </div>

              <div className="login-feature-item">
                <span>
                  <i className="bi bi-cloud-sun"></i>
                </span>
                <div>
                  <strong>Weather Insights</strong>
                  <small>Stay informed about changing conditions.</small>
                </div>
              </div>

              <div className="login-feature-item">
                <span>
                  <i className="bi bi-graph-up-arrow"></i>
                </span>
                <div>
                  <strong>Farm Management</strong>
                  <small>Manage your agricultural activities.</small>
                </div>
              </div>
            </div>

            <div className="login-floating-card">
              <div className="floating-leaf">
                <i className="bi bi-leaf"></i>
              </div>

              <div>
                <strong>Grow Smarter Every Day</strong>
                <span>Your farm journey continues with AgriSmart.</span>
              </div>

              <i className="bi bi-arrow-up-right floating-arrow"></i>
            </div>
          </div>

          <div className="login-visual-footer">
            <span>© 2026 AgriSmart</span>
            <span>Empowering Smart Agriculture</span>
          </div>
        </div>

        {/* RIGHT LOGIN PANEL */}
        <div className="login-form-panel">

          <div className="login-top-bar">
            <Link to="/" className="login-home-link">
              <i className="bi bi-arrow-left"></i>
              Back to Home
            </Link>

            <span className="login-secure-label">
              <i className="bi bi-shield-check"></i>
              Secure Login
            </span>
          </div>

          <div className="login-form-wrapper">

            <div className="login-mobile-brand">
              <i className="bi bi-flower1"></i>
              AgriSmart
            </div>

            <div className="login-heading">
              <div className="login-heading-icon">
                <i className="bi bi-person-check"></i>
              </div>

              <span>WELCOME BACK</span>
              <h2>Welcome Back!</h2>
              <p>Login to continue to your AgriSmart account.</p>
            </div>

            {serverError && (
              <div className="login-api-error" role="alert">
                <i className="bi bi-exclamation-circle"></i>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              {/* EMAIL */}
              <div className="login-field">
                <label htmlFor="email">Email Address</label>

                <div className="login-input-box">
                  <i className="bi bi-envelope"></i>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>

                {errors.email && (
                  <small className="login-field-error">
                    {errors.email}
                  </small>
                )}
              </div>

              {/* PASSWORD */}
              <div className="login-field">
                <div className="login-password-label">
                  <label htmlFor="password">Password</label>
                </div>

                <div className="login-input-box">
                  <i className="bi bi-lock"></i>

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    <i
                      className={`bi ${
                        showPassword ? "bi-eye-slash" : "bi-eye"
                      }`}
                    ></i>
                  </button>
                </div>

                {errors.password && (
                  <small className="login-field-error">
                    {errors.password}
                  </small>
                )}
              </div>

              {/* OPTIONS */}
              <div className="login-options">
                <label className="remember-option">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <Link to="/forgot-password" className="forgot-password">
                  Forgot Password?
                </Link>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to Account
                    <i className="bi bi-arrow-right"></i>
                  </>
                )}
              </button>
            </form>

            <div className="login-divider">
              <span>NEW TO AGRISMART?</span>
            </div>

            <div className="login-register-box">
              <div className="register-box-icon">
                <i className="bi bi-person-plus"></i>
              </div>

              <div className="register-box-text">
                <strong>Create Your Farmer Account</strong>
                <span>
                  Join AgriSmart and manage your farm smarter.
                </span>
              </div>

              <Link to="/register" aria-label="Create account">
                <i className="bi bi-arrow-up-right"></i>
              </Link>
            </div>

            <div className="login-bottom-note">
              <i className="bi bi-shield-lock"></i>
              Your account information is securely protected.
            </div>
          </div>

          <div className="login-panel-footer">
            <span>© 2026 AgriSmart</span>
            <span>
              <i className="bi bi-circle-fill"></i> Smart Agriculture Platform
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
