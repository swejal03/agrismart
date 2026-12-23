
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import "./FarmerDashboard.css";

const API_BASE = "http://localhost:5000/api";

const FarmerDashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    farms: null,
    recommendations: null,
    cropLibrary: null
  });

  const [loading, setLoading] = useState(true);

  const extractCount = (data, arrayKeys = []) => {
    if (typeof data?.count === "number") return data.count;
    if (typeof data?.total === "number") return data.total;

    for (const key of arrayKeys) {
      if (Array.isArray(data?.[key])) {
        return data[key].length;
      }
    }

    return null;
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchDashboardStats = async () => {
      setLoading(true);

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const requests = await Promise.allSettled([
        axios.get(`${API_BASE}/farms`, config),
        axios.get(`${API_BASE}/advisory/my`, config),
        axios.get(`${API_BASE}/crop-information`, config)
      ]);

      if (!isMounted) return;

      if (requests[0].status === "fulfilled") {
        setStats(prev => ({
          ...prev,
          farms: extractCount(requests[0].value.data, ["farms"])
        }));
      } else {
        console.error("Farm count error:", requests[0].reason);
        setStats(prev => ({ ...prev, farms: null }));
      }

      if (requests[1].status === "fulfilled") {
        setStats(prev => ({
          ...prev,
          recommendations: extractCount(
            requests[1].value.data,
            ["advisories", "recommendations"]
          )
        }));
      } else {
        console.error("Recommendation count error:", requests[1].reason);
        setStats(prev => ({ ...prev, recommendations: null }));
      }

      if (requests[2].status === "fulfilled") {
        setStats(prev => ({
          ...prev,
          cropLibrary: extractCount(
            requests[2].value.data,
            ["crops", "cropInformation", "cropInformations"]
          )
        }));
      } else {
        console.error("Crop library count error:", requests[2].reason);
        setStats(prev => ({ ...prev, cropLibrary: null }));
      }

      setLoading(false);
    };

    fetchDashboardStats();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayCount = value => {
    if (loading) return "...";
    return value === null ? "--" : value;
  };

  // Main sidebar menu
  const menuItems = [
    {
      title: "Dashboard",
      icon: "bi-grid",
      path: "/farmer/dashboard"
    },
    {
      title: "My Profile",
      icon: "bi-person",
      path: "/farmer/profile"
    },
    {
      title: "My Farm",
      icon: "bi-house",
      path: "/farmer/farm"
    },
    {
      title: "Crop Recommendations",
      icon: "bi-lightbulb",
      path: "/farmer/recommendations"
    },
    {
      title: "Crop Information",
      icon: "bi-journal-richtext",
      path: "/farmer/crop-information"
    },
    {
      title: "Weather Forecast",
      icon: "bi-cloud-sun",
      path: "/farmer/weather"
    },
    {
      title: "Disease Advisory",
      icon: "bi-shield-check",
      path: "/farmer/diseases"
    }
  ];

  // New farm management features
  const farmManagementItems = [
    {
      title: "Crop Planning",
      icon: "bi-calendar2-week",
      path: "/farmer/crop-planning"
    },
    {
      title: "Growth Monitoring",
      icon: "bi-graph-up-arrow",
      path: "/farmer/growth-monitoring"
    },
    {
      title: "Expenses & Income",
      icon: "bi-wallet2",
      path: "/farmer/expenses"
    },
    {
      title: "Inventory",
      icon: "bi-box-seam",
      path: "/farmer/inventory"
    },
    {
      title: "Reminders",
      icon: "bi-bell",
      path: "/farmer/reminders"
    },
    {
      title: "Farm Diary",
      icon: "bi-journal-text",
      path: "/farmer/farm-diary"
    },
    {
      title: "Report Crop Problem",
      icon: "bi-exclamation-triangle",
      path: "/farmer/report-problem"
    }
  ];

  // Dashboard statistics
  const dashboardCards = [
    {
      title: "My Farms",
      value: displayCount(stats.farms),
      icon: "bi-house-door",
      color: "green",
      description: "Manage your registered farms",
      path: "/farmer/farm"
    },
    {
      title: "Crop Library",
      value: displayCount(stats.cropLibrary),
      icon: "bi-flower1",
      color: "orange",
      description: "Explore available crop information",
      path: "/farmer/crop-information"
    },
    {
      title: "Recommendations",
      value: displayCount(stats.recommendations),
      icon: "bi-lightbulb",
      color: "blue",
      description: "View your generated recommendations",
      path: "/farmer/recommendations"
    },
    {
      title: "Weather Updates",
      value: "--",
      icon: "bi-cloud-sun",
      color: "purple",
      description: "Check current weather conditions",
      path: "/farmer/weather"
    }
  ];

  // All services displayed on the dashboard
  const quickAccessItems = [
    {
      title: "Crop Recommendations",
      description: "Find suitable crops for your farm based on soil and season.",
      icon: "bi-lightbulb",
      path: "/farmer/recommendations",
      action: "Explore Recommendations",
      color: "orange"
    },
    {
      title: "Crop Information",
      description: "Learn about crops, cultivation methods, seasons and more.",
      icon: "bi-journal-richtext",
      path: "/farmer/crop-information",
      action: "Explore Crop Library",
      color: "green"
    },
    {
      title: "Weather Forecast",
      description: "Check current weather conditions and upcoming forecasts.",
      icon: "bi-cloud-sun",
      path: "/farmer/weather",
      action: "Check Weather",
      color: "blue"
    },
    {
      title: "Disease Advisory",
      description: "Identify crop diseases and learn about prevention methods.",
      icon: "bi-shield-check",
      path: "/farmer/diseases",
      action: "View Disease Advisory",
      color: "purple"
    },
    {
      title: "Crop Planning",
      description: "Plan sowing, irrigation, fertilizer application and harvesting.",
      icon: "bi-calendar2-week",
      path: "/farmer/crop-planning",
      action: "Start Crop Planning",
      color: "green"
    },
    {
      title: "Growth Monitoring",
      description: "Track crop growth stages, plant health and observations.",
      icon: "bi-graph-up-arrow",
      path: "/farmer/growth-monitoring",
      action: "Monitor Growth",
      color: "blue"
    },
    {
      title: "Expenses & Income",
      description: "Record farming expenses, income and calculate your profit.",
      icon: "bi-wallet2",
      path: "/farmer/expenses",
      action: "Manage Finances",
      color: "orange"
    },
    {
      title: "Inventory Management",
      description: "Manage seeds, fertilizers, pesticides, tools and farm stock.",
      icon: "bi-box-seam",
      path: "/farmer/inventory",
      action: "Manage Inventory",
      color: "purple"
    },
    {
      title: "Reminders",
      description: "Keep track of important farming activities and upcoming tasks.",
      icon: "bi-bell",
      path: "/farmer/reminders",
      action: "View Reminders",
      color: "orange"
    },
    {
      title: "Farm Diary",
      description: "Maintain daily records of your farming activities and observations.",
      icon: "bi-journal-text",
      path: "/farmer/farm-diary",
      action: "Open Farm Diary",
      color: "green"
    },
    {
      title: "Report Crop Problem",
      description: "Report crop issues and receive guidance from the administrator.",
      icon: "bi-exclamation-triangle",
      path: "/farmer/report-problem",
      action: "Report a Problem",
      color: "red"
    }
  ];

  return (
    <div className="farmer-dashboard">

      {/* Sidebar */}
      <aside className="farmer-sidebar">

        <div className="farmer-sidebar-brand">
          <i className="bi bi-flower3"></i>
          <span>AgriSmart</span>
        </div>

        <div className="farmer-sidebar-user">
          <div className="farmer-user-avatar">
            <i className="bi bi-person-fill"></i>
          </div>

          <div>
            <h6>{user?.name || "Farmer"}</h6>
            <span>Farmer Account</span>
          </div>
        </div>

        <div className="farmer-sidebar-menu">

          <p className="farmer-menu-heading">MAIN MENU</p>

          {menuItems.map(item => (
            <Link
              to={item.path}
              key={item.path}
              className="farmer-menu-link"
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </Link>
          ))}

          <p className="farmer-menu-heading farmer-menu-subheading">
            FARM MANAGEMENT
          </p>

          {farmManagementItems.map(item => (
            <Link
              to={item.path}
              key={item.path}
              className="farmer-menu-link"
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.title}</span>
            </Link>
          ))}

        </div>

        <div className="farmer-sidebar-bottom">
          <button
            type="button"
            className="farmer-logout-btn"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="farmer-main-content">

        {/* Topbar */}
        <div className="farmer-topbar">
          <div>
            <h4>Farmer Dashboard</h4>
            <p>Welcome to your AgriSmart workspace</p>
          </div>

          <div className="farmer-topbar-profile">
            <div className="farmer-topbar-avatar">
              <i className="bi bi-person-fill"></i>
            </div>
            <span>{user?.name || "Farmer"}</span>
          </div>
        </div>

        {/* Welcome Section */}
        <section className="farmer-welcome-section">
          <div>
            <span className="farmer-welcome-label">
              YOUR AGRICULTURE PARTNER
            </span>

            <h2>Hello, {user?.name || "Farmer"}!</h2>

            <p>
              Manage your farm, explore crop recommendations and
              make smarter farming decisions with AgriSmart.
            </p>

            <Link
              to="/farmer/farm"
              className="farmer-get-started-btn"
            >
              <i className="bi bi-arrow-right-circle"></i>
              Manage My Farm
            </Link>
          </div>

          <div className="farmer-welcome-icon">
            <i className="bi bi-flower1"></i>
          </div>
        </section>

        {/* Statistics Cards */}
        <section className="farmer-dashboard-stats">
          {dashboardCards.map(card => (
            <Link
              to={card.path}
              className="farmer-stat-card"
              key={card.title}
            >
              <div className={`farmer-stat-icon ${card.color}`}>
                <i className={`bi ${card.icon}`}></i>
              </div>

              <div className="farmer-stat-info">
                <h3>{card.value}</h3>
                <h6>{card.title}</h6>
                <p>{card.description}</p>
              </div>

              <i className="bi bi-arrow-up-right farmer-stat-arrow"></i>
            </Link>
          ))}
        </section>

        {/* Quick Access */}
        <section className="farmer-quick-section">

          <div className="farmer-section-heading">
            <div>
              <h4>Explore AgriSmart Services</h4>
              <p>
                Everything you need to manage your farm in one place.
              </p>
            </div>
          </div>

          <div className="farmer-quick-grid">

            {quickAccessItems.map(item => (
              <Link
                to={item.path}
                className={`farmer-quick-card ${item.color}`}
                key={item.path}
              >
                <div className="farmer-quick-card-top">
                  <div className="farmer-quick-icon">
                    <i className={`bi ${item.icon}`}></i>
                  </div>

                  <i className="bi bi-arrow-up-right farmer-quick-arrow"></i>
                </div>

                <h6>{item.title}</h6>

                <p>{item.description}</p>

                <span className="farmer-quick-action">
                  {item.action}
                  <i className="bi bi-arrow-right"></i>
                </span>
              </Link>
            ))}

          </div>
        </section>

        {/* Getting Started */}
        <section className="farmer-getting-started">
          <div>
            <h4>Let's Make Your Farming Smarter!</h4>
            <p>
              Plan your crops, monitor growth, manage stock and
              maintain a complete record of your farming activities.
            </p>
          </div>

          <Link to="/farmer/crop-planning">
            Explore Farm Management
            <i className="bi bi-arrow-right"></i>
          </Link>
        </section>

      </main>
    </div>
  );
};

export default FarmerDashboard;
