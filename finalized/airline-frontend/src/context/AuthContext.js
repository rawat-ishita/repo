import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getToken,
  setToken as persistToken,
  clearToken,
  registerUnauthorizedHandler,
} from "../api/axios";
import { login as loginRequest, register as registerRequest, decodeToken, isTokenExpired } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => {
    const stored = getToken();
    if (stored && !isTokenExpired(stored)) return stored;
    if (stored) clearToken();
    return null;
  });

  const user = useMemo(() => {
    if (!token) return null;
    const decoded = decodeToken(token);
    // backendAuth's JwtUtil sets the subject to the user's email - there is
    // no name/id in the token payload, so that's all we can read here
    // without an extra call.
    return decoded ? { email: decoded.sub } : null;
  }, [token]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearToken();
      setTokenState(null);
    });
  }, []);

  async function login(credentials) {
    const data = await loginRequest(credentials);
    persistToken(data.token);
    setTokenState(data.token);
    return data;
  }

  async function register(details) {
    return registerRequest(details);
  }

  function logout() {
    clearToken();
    setTokenState(null);
  }

  const value = {
    token,
    user,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
