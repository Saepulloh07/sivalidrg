// frontend/service/auth.js
import api from "./api";

export const authService = {
  async login(nip, password) {
    console.log("authService.login → attempting login for:", nip);

    try {
      const response = await api.post("/api/auth/login", {
        nip,
        password,
      });

      const { accessToken, refreshToken, user } = response.data;

      if (!accessToken || !refreshToken || !user) {
        throw new Error("Invalid login response structure");
      }

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("user", JSON.stringify(user));

      console.log("authService.login → success:", { user });

      return { accessToken, refreshToken, user };
    } catch (error) {
      console.error(
        "authService.login → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  async register(userData) {
    try {
      const response = await api.post("/api/auth/register", userData);
      return response.data;
    } catch (error) {
      console.error("authService.register → error:", error);
      throw error;
    }
  },

  async getProfile() {
    try {
      const response = await api.get("/api/auth/profile");
      return response.data;
    } catch (error) {
      console.error("authService.getProfile → error:", error);
      throw error;
    }
  },

  async getAllUsers(params = {}) {
    try {
      const response = await api.get("/api/auth/users", { params });
      return response.data;
    } catch (error) {
      console.error("authService.getAllUsers → error:", error);
      throw error;
    }
  },

  logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    console.log("authService.logout → cleared all tokens");
  },

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) return null;
      return JSON.parse(userStr);
    } catch (error) {
      console.error("getCurrentUser → JSON parse error:", error);
      return null;
    }
  },

  getAccessToken() {
    return localStorage.getItem("accessToken");
  },

  setAccessToken(token) {
    localStorage.setItem("accessToken", token);
  },

  getRefreshToken() {
    return localStorage.getItem("refreshToken");
  },

  isAuthenticated() {
    const token = localStorage.getItem("accessToken");
    return !!token;
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user?.role === "admin";
  },
};
