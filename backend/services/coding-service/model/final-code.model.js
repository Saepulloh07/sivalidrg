// backend/services/coding-service/model/final-code.model.js
const { pool } = require("../../../shared/db/mariadb");

class FinalCode {
  static async create({
    coding_case_id,
    code,
    code_type,
    description,
    source,
    added_by,
  }) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        `INSERT INTO final_codes 
         (coding_case_id, code, code_type, description, source, added_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [coding_case_id, code, code_type, description, source, added_by]
      );

      return {
        id: Number(result.insertId),
        coding_case_id,
        code,
        code_type,
        description,
        source,
        added_by,
      };
    } finally {
      conn.release();
    }
  }

  static async bulkCreate(coding_case_id, codes, added_by) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const results = [];
      for (const codeData of codes) {
        const result = await conn.query(
          `INSERT INTO final_codes 
           (coding_case_id, code, code_type, description, source, added_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, NOW())`,
          [
            coding_case_id,
            codeData.code,
            codeData.code_type,
            codeData.description || null,
            codeData.source || "manual",
            added_by,
          ]
        );
        results.push({
          id: Number(result.insertId),
          ...codeData,
        });
      }

      await conn.commit();
      return results;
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
        `SELECT fc.*, u.name as added_by_name
         FROM final_codes fc
         LEFT JOIN users u ON fc.added_by = u.id
         WHERE fc.coding_case_id = ?
         ORDER BY fc.code_type, fc.code`,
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
      const result = await conn.query("DELETE FROM final_codes WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async deleteByCodingCaseId(coding_case_id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "DELETE FROM final_codes WHERE coding_case_id = ?",
        [coding_case_id]
      );
      return result.affectedRows;
    } finally {
      conn.release();
    }
  }

  static async update(id, { code, code_type, description }) {
    const conn = await pool.getConnection();
    try {
      const fields = [];
      const values = [];

      if (code !== undefined) {
        fields.push("code = ?");
        values.push(code);
      }
      if (code_type !== undefined) {
        fields.push("code_type = ?");
        values.push(code_type);
      }
      if (description !== undefined) {
        fields.push("description = ?");
        values.push(description);
      }

      if (fields.length === 0) return null;

      values.push(id);
      const sql = `UPDATE final_codes SET ${fields.join(", ")} WHERE id = ?`;

      const result = await conn.query(sql, values);
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  // Get codes grouped by type
  static async getGroupedByCodingCaseId(coding_case_id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT code, code_type, description, source
         FROM final_codes
         WHERE coding_case_id = ?
         ORDER BY code_type, code`,
        [coding_case_id]
      );

      const grouped = {
        icd10: [],
        icd9: [],
      };

      rows.forEach((row) => {
        if (row.code_type === "ICD-10") {
          grouped.icd10.push({
            code: row.code,
            description: row.description,
            source: row.source,
          });
        } else if (row.code_type === "ICD-9-CM") {
          grouped.icd9.push({
            code: row.code,
            description: row.description,
            source: row.source,
          });
        }
      });

      return grouped;
    } finally {
      conn.release();
    }
  }
}

module.exports = FinalCode;
