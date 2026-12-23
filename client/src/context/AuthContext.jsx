import React, { useEffect, useState } from "react";
import AuthContext from "./authContextValue.js";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken =
      localStorage.getItem("agriToken") ||
      sessionStorage.getItem("agriToken");

    const savedUser =
      localStorage.getItem("agriUser") ||
      sessionStorage.getItem("agriUser");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  const login = (userData, authToken, rememberMe = true) => {
    setUser(userData);
    setToken(authToken);

    localStorage.removeItem("agriToken");
    localStorage.removeItem("agriUser");
    sessionStorage.removeItem("agriToken");
    sessionStorage.removeItem("agriUser");

    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem("agriToken", authToken);
    storage.setItem("agriUser", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("agriToken");
    localStorage.removeItem("agriUser");
    sessionStorage.removeItem("agriToken");
    sessionStorage.removeItem("agriUser");
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};