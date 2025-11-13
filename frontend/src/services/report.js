// frontend/services/report.js
import api from "./api";

export const reportService = {
  /**
   * Get full dashboard summary data
   */
  async getDashboard() {
    try {
      const response = await api.get("api/reports/dashboard");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getDashboard → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get average coding time
   */
  async getAverageTime() {
    try {
      const response = await api.get("api/reports/avg-time");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getAverageTime → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get AI accuracy percentage
   */
  async getAiAccuracy() {
    try {
      const response = await api.get("api/reports/ai-accuracy");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getAiAccuracy → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get rejection rate data
   */
  async getRejectionRate() {
    try {
      const response = await api.get("api/reports/rejection-rate");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getRejectionRate → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get top diagnoses (ICD-10)
   */
  async getTopDiagnoses() {
    try {
      const response = await api.get("api/reports/top-diagnoses");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getTopDiagnoses → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get top procedures (ICD-9-CM)
   */
  async getTopProcedures() {
    try {
      const response = await api.get("api/reports/top-procedures");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getTopProcedures → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get INA-CBG distribution
   */
  async getInaCbgDistribution() {
    try {
      const response = await api.get("api/reports/ina-cbg-distribution");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getInaCbgDistribution → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get coder performance data
   */
  async getCoderPerformance() {
    try {
      const response = await api.get("api/reports/coder-performance");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getCoderPerformance → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get case status distribution
   */
  async getCaseStatusDistribution() {
    try {
      const response = await api.get("api/reports/case-status");
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getCaseStatusDistribution → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get monthly statistics
   * @param {Object} params - {year, month}
   */
  async getMonthlyStats(params = {}) {
    try {
      const response = await api.get("api/reports/monthly-stats", { params });
      return response.data;
    } catch (error) {
      console.error(
        "reportService.getMonthlyStats → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};
