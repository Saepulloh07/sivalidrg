// frontend/services/coding.js
import api from "./api";

export const codingService = {
  /**
   * Get all coding cases with optional pagination
   * @param {Object} params - Query params like {page: 1, limit: 10}
   */
  async getCodingCases(params = {}) {
    try {
      const response = await api.get("api/coding-cases", { params });
      return response.data;
    } catch (error) {
      console.error(
        "codingService.getCodingCases → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get single coding case with details
   * @param {string|number} id - Coding case ID
   */
  async getCodingCase(id) {
    try {
      const response = await api.get(`api/coding-cases/${id}`);
      return response.data;
    } catch (error) {
      console.error(
        "codingService.getCodingCase → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Assign coder to a coding case
   * @param {string|number} coding_case_id - Coding case ID
   * @param {string|number} coder_id - Coder user ID
   */
  async assignCoder(coding_case_id, coder_id) {
    try {
      const response = await api.post(
        `api/coding-cases/${coding_case_id}/assign`,
        { coder_id }
      );
      return response.data;
    } catch (error) {
      console.error(
        "codingService.assignCoder → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update final codes for a coding case
   * @param {string|number} coding_case_id - Coding case ID
   * @param {Array} codes - Array of code objects {code, code_type, description, source}
   */
  async updateFinalCodes(coding_case_id, codes) {
    try {
      const response = await api.put(
        `api/coding-cases/${coding_case_id}/codes`,
        {
          codes,
        }
      );
      return response.data;
    } catch (error) {
      console.error(
        "codingService.updateFinalCodes → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Finalize coding for a case (calculates INA-CBG)
   * @param {string|number} coding_case_id - Coding case ID
   */
  async finalizeCoding(coding_case_id) {
    try {
      const response = await api.post(
        `api/coding-cases/${coding_case_id}/finalize`
      );
      return response.data;
    } catch (error) {
      console.error(
        "codingService.finalizeCoding → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete a specific AI recommendation
   * @param {string|number} id - Recommendation ID
   */
  async deleteRecommendation(id) {
    try {
      const response = await api.delete(`api/recommendations/${id}`);
      return response.data;
    } catch (error) {
      console.error(
        "codingService.deleteRecommendation → error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};
