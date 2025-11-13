// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    console.log("AuthProvider init → user from localStorage:", currentUser);
    setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const data = await authService.login(username, password);
      console.log("Login success → setting user:", data.user);
      setUser(data.user);
      return data;
    } catch (error) {
      console.error("Login failed in AuthContext:", error);
      throw error;
    }
  };

  const logout = () => {
    console.log("Logout → clearing all");
    authService.logout();
    setUser(null);
  };

  useEffect(() => {
    window.__AUTH_DEBUG__ = { user, loading };
  }, [user, loading]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
