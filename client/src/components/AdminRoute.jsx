
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

const AdminRoute = () => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Verifying admin access...</p>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/farmer/dashboard" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
