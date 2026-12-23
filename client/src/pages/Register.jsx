
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import "./Register.css";

const API_URL = "http://localhost:5000/api/auth";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Mobile number is required.";
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getPasswordStrength = () => {
    const password = formData.password;

    if (!password) return 0;

    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return strength;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const { confirmPassword, ...registrationData } = formData;

      const response = await axios.post(
        `${API_URL}/register`,
        {
          ...registrationData,
          name: registrationData.name.trim(),
          email: registrationData.email.trim(),
          phone: registrationData.phone.trim(),
        }
      );

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid response received from server.");
      }

      // AuthContext expects user first and token second.
      login(user, token, true);

      navigate("/farmer/dashboard", { replace: true });
    } catch (error) {
      console.error("Registration Error:", error);

      setServerError(
        error.response?.data?.message ||
          error.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength();

  const strengthLabels = [
    "",
    "Very Weak",
    "Weak",
    "Fair",
    "Strong",
    "Very Strong",
  ];

  return (
    <div className="agri-register-page">
      <div className="register-container">

        {/* LEFT VISUAL PANEL */}
        <div className="register-side-panel">
          <div className="register-side-overlay"></div>

          <Link to="/" className="register-logo">
            <span className="register-logo-icon">
              <i className="bi bi-flower1"></i>
            </span>
            AgriSmart
          </Link>

          <div className="register-side-content">
            <span className="register-side-tag">
              <i className="bi bi-stars"></i>
              YOUR FARM, YOUR FUTURE
            </span>

            <h1>
              Grow Smarter
              <span>with AgriSmart</span>
            </h1>

            <p>
              Join AgriSmart and discover smarter ways to manage
              your farm, explore crops, and improve your
              agricultural decisions.
            </p>

            <div className="register-benefit-list">
              <div>
                <i className="bi bi-check-circle-fill"></i>
                Smart crop recommendations
              </div>

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Easy farm management
              </div>

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Weather and farming insights
              </div>

              <div>
                <i className="bi bi-check-circle-fill"></i>
                Agricultural information and guidance
              </div>
            </div>

            <div className="register-quote">
              <i className="bi bi-quote"></i>
              <p>
                Smart decisions today create a better harvest tomorrow.
              </p>
            </div>
          </div>

          <div className="register-side-footer">
            <span>© 2026 AgriSmart</span>
            <span>Empowering Farmers</span>
          </div>
        </div>

        {/* RIGHT REGISTRATION PANEL */}
        <div className="register-main">

          <div className="register-top">
            <p>Already registered?</p>

            <Link to="/login" className="register-home-link">
              <i className="bi bi-box-arrow-in-right"></i>
              Login
            </Link>
          </div>

          <div className="register-form-wrapper">

            <div className="register-mobile-footer">
              <i className="bi bi-flower1"></i> AgriSmart
            </div>

            <div className="register-heading">
              <div className="register-heading-icon">
                <i className="bi bi-person-plus-fill"></i>
              </div>

              <div>
                <span>JOIN AGRISMART</span>
                <h2>Create Your Account</h2>
                <p>Register as a farmer to get started.</p>
              </div>
            </div>

            {serverError && (
              <div className="register-api-error" role="alert">
                <i className="bi bi-exclamation-circle"></i>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              {/* PERSONAL INFORMATION */}
              <div className="form-section">
                <div className="form-section-heading">
                  <div className="section-icon">
                    <i className="bi bi-person"></i>
                  </div>

                  <div>
                    <h3>Personal Information</h3>
                    <p>Enter your basic contact details.</p>
                  </div>
                </div>

                <div className="register-grid">

                  {/* NAME */}
                  <div className="register-field full-width">
                    <label htmlFor="name">
                      Full Name <span>*</span>
                    </label>

                    <div className="register-input-box">
                      <i className="bi bi-person"></i>

                      <input
                        type="text"
                        id="name"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        autoComplete="name"
                      />
                    </div>

                    {errors.name && (
                      <small className="field-error">
                        {errors.name}
                      </small>
                    )}
                  </div>

                  {/* EMAIL */}
                  <div className="register-field">
                    <label htmlFor="email">
                      Email Address <span>*</span>
                    </label>

                    <div className="register-input-box">
                      <i className="bi bi-envelope"></i>

                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                      />
                    </div>

                    {errors.email && (
                      <small className="field-error">
                        {errors.email}
                      </small>
                    )}
                  </div>

                  {/* PHONE */}
                  <div className="register-field">
                    <label htmlFor="phone">
                      Mobile Number <span>*</span>
                    </label>

                    <div className="register-input-box">
                      <i className="bi bi-telephone"></i>

                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={handleChange}
                        maxLength={10}
                        autoComplete="tel"
                      />
                    </div>

                    {errors.phone && (
                      <small className="field-error">
                        {errors.phone}
                      </small>
                    )}
                  </div>
                </div>
              </div>

              {/* ACCOUNT SECURITY */}
              <div className="form-section">
                <div className="form-section-heading">
                  <div className="section-icon">
                    <i className="bi bi-shield-lock"></i>
                  </div>

                  <div>
                    <h3>Account Security</h3>
                    <p>Create a secure password for your account.</p>
                  </div>
                </div>

                <div className="register-grid">

                  {/* PASSWORD */}
                  <div className="register-field">
                    <label htmlFor="password">
                      Password <span>*</span>
                    </label>

                    <div className="register-input-box">
                      <i className="bi bi-lock"></i>

                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        className="register-eye"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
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
                      <small className="field-error">
                        {errors.password}
                      </small>
                    )}

                    {formData.password && (
                      <div className="password-strength">
                        <div className="strength-bars">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <span
                              key={level}
                              className={
                                level <= passwordStrength
                                  ? `active strength-${passwordStrength}`
                                  : ""
                              }
                            ></span>
                          ))}
                        </div>

                        <small>
                          {strengthLabels[passwordStrength]}
                        </small>
                      </div>
                    )}

                    {!formData.password && (
                      <small className="field-hint">
                        Use at least 8 characters.
                      </small>
                    )}
                  </div>

                  {/* CONFIRM PASSWORD */}
                  <div className="register-field">
                    <label htmlFor="confirmPassword">
                      Confirm Password <span>*</span>
                    </label>

                    <div className="register-input-box">
                      <i className="bi bi-shield-check"></i>

                      <input
                        type={
                          showConfirmPassword ? "text" : "password"
                        }
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        className="register-eye"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        <i
                          className={`bi ${
                            showConfirmPassword
                              ? "bi-eye-slash"
                              : "bi-eye"
                          }`}
                        ></i>
                      </button>
                    </div>

                    {errors.confirmPassword && (
                      <small className="field-error">
                        {errors.confirmPassword}
                      </small>
                    )}
                  </div>
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                className="register-create-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="register-spinner"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Farmer Account
                    <i className="bi bi-arrow-right"></i>
                  </>
                )}
              </button>

              <div className="register-secure-note">
                <i className="bi bi-shield-check"></i>
                Your personal information is securely protected.
              </div>
            </form>

            <div className="register-bottom-login">
              Already have an account?{" "}
              <Link to="/login">Login Here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
