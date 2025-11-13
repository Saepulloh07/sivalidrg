// backend/services/coding-service/model/recommendation.model.js
const { pool } = require("../../../shared/db/mariadb");

class Recommendation {
  static async upsert(coding_case_id, recommendations) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Hapus rekomendasi lama
      await conn.query(
        "DELETE FROM ai_recommendations WHERE coding_case_id = ?",
        [coding_case_id]
      );

      // Insert baru
      for (const rec of recommendations) {
        await conn.query(
          `INSERT INTO ai_recommendations 
           (coding_case_id, code, code_type, description, confidence, evidence, 
            highlight_start, highlight_end, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            coding_case_id,
            rec.code,
            rec.code_type,
            rec.description || null,
            rec.confidence,
            rec.evidence || null,
            rec.highlight_start || null,
            rec.highlight_end || null,
          ]
        );
      }

      await conn.commit();
      return { coding_case_id, count: recommendations.length };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async findByCodingCaseId(coding_case_id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT id, code, code_type, description, confidence, evidence,
                highlight_start, highlight_end, created_at
         FROM ai_recommendations 
         WHERE coding_case_id = ? 
         ORDER BY confidence DESC, code_type, code`,
        [coding_case_id]
      );
      return rows;
    } finally {
      conn.release();
    }
  }

  static async deleteById(id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "DELETE FROM ai_recommendations WHERE id = ?",
        [id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async updateConfidence(id, confidence) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "UPDATE ai_recommendations SET confidence = ? WHERE id = ?",
        [confidence, id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }
}

module.exports = Recommendation;
