import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem("atsc_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await apiClient.get("/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem("atsc_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async (usuario, password) => {
    const { data } = await apiClient.post("/auth/login", { usuario, password });
    localStorage.setItem("atsc_token", data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem("atsc_token")) {
        await apiClient.post("/auth/logout");
      }
    } catch {
      // Ignorar errores de red al cerrar sesión
    } finally {
      localStorage.removeItem("atsc_token");
      setUser(null);
    }
  }, []);

  const value = useMemo(() => {
    const isAuthenticated = Boolean(user);
    const isAdmin = Boolean(user && (user.rol === "admin" || user.tipo === 1));
    const isSubComision = Boolean(user && (isAdmin || user.subComision));
    const canWrite = Boolean(user && user.rol !== "lectura" && user.tipo !== 2);
    const canViewCuotas = Boolean(user && (isAdmin || user.subComision || user.tipo !== 0));

    return {
      user,
      loading,
      isAuthenticated,
      isAdmin,
      isSubComision,
      canWrite,
      canViewCuotas,
      login,
      logout,
      refreshSession: loadSession,
    };
  }, [user, loading, login, logout, loadSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
};
