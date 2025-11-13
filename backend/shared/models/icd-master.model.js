// backend/shared/models/icd-master.model.js
const { pool } = require("../db/mariadb");

class IcdMaster {
  static async findByCode(code, code_type) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        "SELECT * FROM icd_master WHERE code = ? AND code_type = ?",
        [code, code_type]
      );
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async search({ query = "", code_type = null, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      let sql = `
        SELECT id, code, code_type, description, category
        FROM icd_master
        WHERE 1=1
      `;
      let countSql = "SELECT COUNT(*) as total FROM icd_master WHERE 1=1";
      const params = [];
      const countParams = [];

      if (query) {
        const like = `%${query}%`;
        sql += " AND (code LIKE ? OR description LIKE ?)";
        countSql += " AND (code LIKE ? OR description LIKE ?)";
        params.push(like, like);
        countParams.push(like, like);
      }

      if (code_type) {
        sql += " AND code_type = ?";
        countSql += " AND code_type = ?";
        params.push(code_type);
        countParams.push(code_type);
      }

      sql += " ORDER BY code LIMIT ? OFFSET ?";
      params.push(limit, offset);

      const rows = await conn.query(sql, params);
      const [{ total }] = await conn.query(countSql, countParams);

      return {
        data: rows,
        pagination: {
          page,
          limit,
          total: Number(total),
          totalPages: Math.ceil(total / limit),
        },
      };
    } finally {
      conn.release();
    }
  }

  static async create({ code, code_type, description, category = null }) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        `INSERT INTO icd_master (code, code_type, description, category)
         VALUES (?, ?, ?, ?)`,
        [code, code_type, description, category]
      );

      return {
        id: Number(result.insertId),
        code,
        code_type,
        description,
        category,
      };
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        throw new Error("Kode ICD sudah ada");
      }
      throw err;
    } finally {
      conn.release();
    }
  }

  static async update(id, { description, category }) {
    const conn = await pool.getConnection();
    try {
      const fields = [];
      const values = [];

      if (description !== undefined) {
        fields.push("description = ?");
        values.push(description);
      }
      if (category !== undefined) {
        fields.push("category = ?");
        values.push(category);
      }

      if (fields.length === 0) return null;

      values.push(id);
      const sql = `UPDATE icd_master SET ${fields.join(", ")} WHERE id = ?`;

      const result = await conn.query(sql, values);
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query("DELETE FROM icd_master WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async bulkImport(codes) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      let imported = 0;
      let skipped = 0;

      for (const item of codes) {
        try {
          await conn.query(
            `INSERT INTO icd_master (code, code_type, description, category)
             VALUES (?, ?, ?, ?)`,
            [item.code, item.code_type, item.description, item.category || null]
          );
          imported++;
        } catch (err) {
          if (err.code === "ER_DUP_ENTRY") {
            skipped++;
          } else {
            throw err;
          }
        }
      }

      await conn.commit();
      return { imported, skipped, total: codes.length };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // Get categories
  static async getCategories(code_type = null) {
    const conn = await pool.getConnection();
    try {
      let sql = `
        SELECT DISTINCT category, COUNT(*) as count
        FROM icd_master
        WHERE category IS NOT NULL
      `;
      const params = [];

      if (code_type) {
        sql += " AND code_type = ?";
        params.push(code_type);
      }

      sql += " GROUP BY category ORDER BY category";

      const rows = await conn.query(sql, params);
      return rows.map((r) => ({
        category: r.category,
        count: Number(r.count),
      }));
    } finally {
      conn.release();
    }
  }
}

module.exports = IcdMaster;
