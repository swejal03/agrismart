import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api/admin-dashboard";

const menuGroups = [
  {
    heading: "MAIN MENU",
    items: [
      {
        title: "Overview",
        icon: "bi-grid-1x2-fill",
        path: "/admin/dashboard",
      },
      {
        title: "Manage Farmers",
        icon: "bi-people-fill",
        path: "/admin/farmers",
      },
    ],
  },
  {
    heading: "AGRICULTURE MANAGEMENT",
    items: [
      {
        title: "Manage Crops",
        icon: "bi-flower1",
        path: "/admin/crops",
      },
      {
        title: "Crop Information",
        icon: "bi-journal-richtext",
        path: "/admin/crop-information",
      },
      {
        title: "Manage Soils",
        icon: "bi-layers-fill",
        path: "/admin/soils",
      },
      {
        title: "Disease Advisory",
        icon: "bi-shield-plus",
        path: "/admin/diseases",
      },
      {
        title: "Crop Advisory",
        icon: "bi-lightbulb-fill",
        path: "/admin/advisory",
      },
    ],
  },
  {
    heading: "FARMER ACTIVITY MANAGEMENT",
    items: [
      {
        title: "Crop Planning",
        icon: "bi-calendar2-week-fill",
        path: "/admin/crop-plans",
      },
      {
        title: "Growth Monitoring",
        icon: "bi-graph-up-arrow",
        path: "/admin/growth-monitoring",
      },
      {
        title: "Expenses & Income",
        icon: "bi-cash-stack",
        path: "/admin/expenses",
      },
      {
        title: "Inventory Monitoring",
        icon: "bi-box-seam-fill",
        path: "/admin/inventory",
      },
      {
        title: "Reminders",
        icon: "bi-bell-fill",
        path: "/admin/reminders",
      },
      {
        title: "Farm Diary",
        icon: "bi-journal-bookmark-fill",
        path: "/admin/farm-diary",
      },
      {
        title: "Crop Problem Reports",
        icon: "bi-exclamation-triangle-fill",
        path: "/admin/crop-problems",
      },
    ],
  },
  {
    heading: "REPORTS",
    items: [
      {
        title: "Reports & Analytics",
        icon: "bi-bar-chart-fill",
        path: "/admin/reports",
      },
    ],
  },
];

const farmerActivityCards = [
  {
    title: "Crop Planning",
    description: "Monitor farmer crop plans, sowing schedules and harvest dates.",
    icon: "bi-calendar2-week-fill",
    color: "green",
    path: "/admin/crop-plans",
    action: "View crop plans",
  },
  {
    title: "Growth Monitoring",
    description: "Review crop growth stages, plant health and farmer observations.",
    icon: "bi-graph-up-arrow",
    color: "blue",
    path: "/admin/growth-monitoring",
    action: "View growth records",
  },
  {
    title: "Expenses & Income",
    description: "Review farm income, expenses and financial records.",
    icon: "bi-cash-stack",
    color: "orange",
    path: "/admin/expenses",
    action: "View financial records",
  },
  {
    title: "Inventory Monitoring",
    description: "Monitor farm stock, available supplies and low-stock items.",
    icon: "bi-box-seam-fill",
    color: "purple",
    path: "/admin/inventory",
    action: "View inventory",
  },
  {
    title: "Reminders",
    description: "Review farmer reminders and important agricultural activities.",
    icon: "bi-bell-fill",
    color: "pink",
    path: "/admin/reminders",
    action: "View reminders",
  },
  {
    title: "Farm Diary",
    description: "Read farmer activity records and daily farm updates.",
    icon: "bi-journal-bookmark-fill",
    color: "teal",
    path: "/admin/farm-diary",
    action: "View farm diary",
  },
  {
    title: "Crop Problem Reports",
    description: "Review reported crop problems and provide administrative advice.",
    icon: "bi-exclamation-triangle-fill",
    color: "red",
    path: "/admin/crop-problems",
    action: "Review reports",
  },
];

const AdminDashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [dashboardData, setDashboardData] = useState({
    totalFarmers: 0,
    totalCrops: 0,
    totalRecommendations: 0,
    totalDiseases: 0,
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const adminName = user?.name || "Administrator";
  const firstName = adminName.split(" ")[0];

  const fetchDashboardData = useCallback(
    async (showLoader = false) => {
      if (!token) return;

      if (showLoader) setRefreshing(true);

      try {
        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data?.success) {
          const statistics = response.data.statistics || {};

          setDashboardData({
            totalFarmers: statistics.totalFarmers ?? 0,
            totalCrops: statistics.totalCrops ?? 0,
            totalRecommendations:
              statistics.totalRecommendations ?? 0,
            totalDiseases: statistics.totalDiseases ?? 0,
          });

          setActivities(
            Array.isArray(response.data.activities)
              ? response.data.activities
              : []
          );

          setError("");
          setLastUpdated(new Date());
        } else {
          setError(
            response.data?.message ||
              "Unable to load dashboard data."
          );
        }
      } catch (err) {
        console.error("Admin dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to connect to the dashboard server."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Please log in again to view dashboard data.");
      return;
    }

    fetchDashboardData();

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, [token, fetchDashboardData]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const statistics = [
    {
      title: "Total Farmers",
      value: dashboardData.totalFarmers,
      note: "Registered farmer accounts",
      icon: "bi-people-fill",
      color: "green",
    },
    {
      title: "Total Crops",
      value: dashboardData.totalCrops,
      note: "Available crop records",
      icon: "bi-flower1",
      color: "orange",
    },
    {
      title: "Recommendations",
      value: dashboardData.totalRecommendations,
      note: "Generated crop recommendations",
      icon: "bi-lightbulb-fill",
      color: "blue",
    },
    {
      title: "Disease Records",
      value: dashboardData.totalDiseases,
      note: "Disease advisory records",
      icon: "bi-shield-plus",
      color: "purple",
    },
  ];

  const getActivityIcon = (entityType) => {
    switch (entityType) {
      case "Registration":
        return "bi-person-plus-fill";
      case "Crop Advisory":
        return "bi-lightbulb-fill";
      case "Farm":
        return "bi-house-fill";
      case "Profile":
        return "bi-person-fill-gear";
      default:
        return "bi-activity";
    }
  };

  const formatActivityDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">
            <i className="bi bi-flower1"></i>
          </div>

          <div>
            <h4>AgriSmart</h4>
            <span>ADMINISTRATION</span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="admin-profile-mini">
          <div className="admin-avatar">
            <i className="bi bi-person-fill"></i>
          </div>

          <div className="admin-profile-info">
            <h6>{adminName}</h6>
            <span>Super Administrator</span>
          </div>

          <i className="bi bi-patch-check-fill admin-verified"></i>
        </div>

        <nav className="admin-navigation">
          {menuGroups.map((group) => (
            <div className="admin-menu-group" key={group.heading}>
              <div className="admin-menu-label">
                {group.heading}
              </div>

              {group.items.map((item) => (
                <Link
                  key={item.title}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`admin-nav-link ${
                    item.title === "Overview" ? "active" : ""
                  }`}
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.title}</span>

                  {item.title === "Overview" && (
                    <span className="admin-active-indicator" />
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-help-card">
            <div className="admin-help-icon">
              <i className="bi bi-headset"></i>
            </div>

            <h6>Need assistance?</h6>
            <p>
              Manage your AgriSmart platform and support farmers.
            </p>
          </div>

          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-left"></i>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <i className="bi bi-list"></i>
            </button>

            <div>
              <span className="admin-breadcrumb">
                AgriSmart / Administration
              </span>
              <h5>Dashboard Overview</h5>
            </div>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-status">
              <span></span>
              System Online
            </div>

            <div className="admin-top-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="admin-top-user">
              <strong>{firstName}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {/* Welcome */}
          <section className="admin-welcome">
            <div className="admin-welcome-content">
              <span className="admin-welcome-label">
                <i className="bi bi-sun-fill"></i>
                YOUR AGRICULTURE CONTROL CENTER
              </span>

              <h1>Good to see you, {firstName}!</h1>

              <p>
                Manage agricultural resources, monitor farmer
                activities and support a smarter farming ecosystem
                through one platform.
              </p>

              <Link
                to="/admin/farmers"
                className="admin-welcome-btn"
              >
                Explore Farmers
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

            <div className="admin-welcome-art">
              <i className="bi bi-flower3"></i>
              <i className="bi bi-flower1"></i>
              <i className="bi bi-tree-fill"></i>
            </div>

            <div className="admin-welcome-decoration"></div>
          </section>

          {/* Statistics */}
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">
                PLATFORM SUMMARY
              </span>
              <h2>Dashboard Statistics</h2>
              <p>Your platform overview at a glance.</p>
            </div>

            <div className="admin-dashboard-refresh">
              <span className="admin-live-label">
                <i className="bi bi-circle-fill"></i>
                Live MongoDB data
              </span>

              <button
                type="button"
                className="admin-refresh-btn"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
              >
                <i
                  className={`bi bi-arrow-clockwise ${
                    refreshing ? "admin-spinning" : ""
                  }`}
                ></i>
                {refreshing ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-dashboard-error">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>

              <button
                type="button"
                onClick={() => fetchDashboardData(true)}
              >
                Try Again
              </button>
            </div>
          )}

          <section className="admin-stats-grid">
            {statistics.map((item) => (
              <div className="admin-stat-card" key={item.title}>
                <div className="admin-stat-top">
                  <div className={`admin-stat-icon ${item.color}`}>
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <i className="bi bi-three-dots admin-stat-more"></i>
                </div>

                <h3>
                  {loading
                    ? "..."
                    : item.value.toLocaleString("en-IN")}
                </h3>

                <h6>{item.title}</h6>
                <p>{item.note}</p>

                <div className="admin-stat-footer">
                  <span>
                    <i className="bi bi-database-check"></i>
                    Live MongoDB records
                  </span>
                </div>
              </div>
            ))}
          </section>

          {/* Farmer activity management */}
          <section className="admin-farmer-management">
            <div className="admin-section-heading admin-feature-heading">
              <div>
                <span className="admin-eyebrow">
                  FARMER SERVICES
                </span>
                <h2>Farmer Activity Management</h2>
                <p>
                  Monitor and review activities recorded by farmers.
                </p>
              </div>
            </div>

            <div className="admin-feature-grid">
              {farmerActivityCards.map((item) => (
                <Link
                  to={item.path}
                  className="admin-feature-card"
                  key={item.title}
                >
                  <div className={`admin-feature-icon ${item.color}`}>
                    <i className={`bi ${item.icon}`}></i>
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <span className="admin-feature-action">
                    {item.action}
                    <i className="bi bi-arrow-up-right"></i>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Existing quick actions and recent activity */}
          <section className="admin-dashboard-grid">
            <div className="admin-panel admin-quick-panel">
              <div className="admin-panel-heading">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Frequently used administration tools</p>
                </div>
                <i className="bi bi-lightning-charge-fill"></i>
              </div>

              <div className="admin-quick-grid">
                <Link
                  to="/admin/farmers"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-green">
                    <i className="bi bi-person-plus-fill"></i>
                  </div>
                  <div>
                    <strong>Farmers</strong>
                    <span>Manage accounts</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>

                <Link
                  to="/admin/crops"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-orange">
                    <i className="bi bi-flower1"></i>
                  </div>
                  <div>
                    <strong>Add Crops</strong>
                    <span>Manage crop library</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>

                <Link
                  to="/admin/crop-information"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-green">
                    <i className="bi bi-journal-richtext"></i>
                  </div>
                  <div>
                    <strong>Crop Information</strong>
                    <span>Update crop details</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>

                <Link
                  to="/admin/soils"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-blue">
                    <i className="bi bi-layers"></i>
                  </div>
                  <div>
                    <strong>Soil Types</strong>
                    <span>Manage soil records</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>

                <Link
                  to="/admin/advisory"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-purple">
                    <i className="bi bi-lightbulb"></i>
                  </div>
                  <div>
                    <strong>Advisory</strong>
                    <span>Manage guidance</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>

                <Link
                  to="/admin/reports"
                  className="admin-quick-action"
                >
                  <div className="quick-icon quick-blue">
                    <i className="bi bi-bar-chart-fill"></i>
                  </div>
                  <div>
                    <strong>Reports</strong>
                    <span>View platform reports</span>
                  </div>
                  <i className="bi bi-arrow-up-right"></i>
                </Link>
              </div>
            </div>

            <div className="admin-panel admin-activity-panel">
              <div className="admin-panel-heading">
                <div>
                  <h3>Recent Farmer Activity</h3>
                  <p>Latest farmer registrations and updates</p>
                </div>
                <i className="bi bi-clock-history"></i>
              </div>

              {loading ? (
                <div className="admin-empty-activity">
                  <div className="admin-empty-icon">
                    <i className="bi bi-arrow-repeat admin-spinning"></i>
                  </div>
                  <h5>Loading activities...</h5>
                  <p>Fetching the latest platform updates.</p>
                </div>
              ) : activities.length === 0 ? (
                <div className="admin-empty-activity">
                  <div className="admin-empty-icon">
                    <i className="bi bi-inbox"></i>
                  </div>
                  <h5>No activity yet</h5>
                  <p>
                    New farmer registrations and crop
                    recommendations will appear here.
                  </p>
                </div>
              ) : (
                <div className="admin-activity-list">
                  {activities.map((activity, index) => (
                    <div
                      className="admin-activity-item"
                      key={activity._id || index}
                    >
                      <div className="admin-activity-icon">
                        <i
                          className={`bi ${getActivityIcon(
                            activity.entityType
                          )}`}
                        ></i>
                      </div>

                      <div className="admin-activity-details">
                        <strong>
                          {activity.farmerName || "Farmer"}
                        </strong>
                        <h6>
                          {activity.action || "Platform Activity"}
                        </h6>
                        <p>
                          {activity.description ||
                            "Activity recorded."}
                        </p>
                        <span>
                          <i className="bi bi-clock"></i>
                          {formatActivityDate(activity.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {lastUpdated && (
                <div className="admin-activity-updated">
                  Last updated:{" "}
                  {lastUpdated.toLocaleTimeString("en-IN")}
                </div>
              )}
            </div>
          </section>

          {/* Bottom banner */}
          <section className="admin-bottom-banner">
            <div className="admin-bottom-icon">
              <i className="bi bi-stars"></i>
            </div>

            <div>
              <h5>Build a smarter agricultural future</h5>
              <p>
                Keep crop information and farmer advisory resources
                updated.
              </p>
            </div>

            <Link to="/admin/crop-information">
              Add Crop Details
              <i className="bi bi-arrow-right"></i>
            </Link>
          </section>

          <footer className="admin-footer">
            <span>
              © {new Date().getFullYear()} AgriSmart. All rights
              reserved.
            </span>
            <span>
              Smart Agriculture & Crop Advisory System
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;