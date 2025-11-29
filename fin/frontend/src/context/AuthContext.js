import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api/client";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [businessId, setBusinessId] = useState(localStorage.getItem("businessId"));
  const [loading, setLoading] = useState(false);

  const login = async (phone) => {
    setLoading(true);
    try {
        const resp = await api.post("/auth/login", { phone });
        setToken(resp.data.token);
        setBusinessId(resp.data.businessId);
        localStorage.setItem("token", resp.data.token);
        localStorage.setItem("businessId", resp.data.businessId);
    } finally {
        setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setBusinessId(null);
  };

  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, businessId, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
