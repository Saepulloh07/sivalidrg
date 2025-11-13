// backend/services/document-service/model/coding-case.model.js
const { pool } = require("../../../shared/db/mariadb");

class CodingCase {
  static async create({ document_id, assigned_to, status = "pending" }) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        `INSERT INTO coding_cases (document_id, assigned_to, status, created_at)
         VALUES (?, ?, ?, NOW())`,
        [document_id, assigned_to, status]
      );

      return {
        id: Number(result.insertId),
        document_id,
        assigned_to,
        status,
      };
    } finally {
      conn.release();
    }
  }

  static async findById(id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT cc.*, d.patient_id, d.source, d.raw_text,
                p.norm, p.name as patient_name,
                u.name as assigned_name
         FROM coding_cases cc
         JOIN documents d ON cc.document_id = d.id
         LEFT JOIN patients p ON d.patient_id = p.id
         LEFT JOIN users u ON cc.assigned_to = u.id
         WHERE cc.id = ?`,
        [id]
      );
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async findByDocumentId(document_id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        "SELECT * FROM coding_cases WHERE document_id = ?",
        [document_id]
      );
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async updateStatus(id, status) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "UPDATE coding_cases SET status = ? WHERE id = ?",
        [status, id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async assignCoder(id, assigned_to) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "UPDATE coding_cases SET assigned_to = ?, status = 'in_progress' WHERE id = ?",
        [assigned_to, id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async finalize(id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "UPDATE coding_cases SET status = 'completed', finalized_at = NOW() WHERE id = ?",
        [id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async findAll({
    page = 1,
    limit = 20,
    status = null,
    assigned_to = null,
  }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      let query = `
        SELECT cc.id, cc.document_id, cc.status, cc.created_at, cc.finalized_at,
               d.patient_id, d.source,
               p.norm, p.name as patient_name,
               u.name as assigned_name
        FROM coding_cases cc
        JOIN documents d ON cc.document_id = d.id
        LEFT JOIN patients p ON d.patient_id = p.id
        LEFT JOIN users u ON cc.assigned_to = u.id
        WHERE 1=1
      `;
      let countQuery = `SELECT COUNT(*) as total FROM coding_cases cc WHERE 1=1`;
      const params = [];
      const countParams = [];

      if (status) {
        query += ` AND cc.status = ?`;
        countQuery += ` AND cc.status = ?`;
        params.push(status);
        countParams.push(status);
      }

      if (assigned_to) {
        query += ` AND cc.assigned_to = ?`;
        countQuery += ` AND cc.assigned_to = ?`;
        params.push(assigned_to);
        countParams.push(assigned_to);
      }

      query += ` ORDER BY cc.created_at DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const rows = await conn.query(query, params);
      const [{ total }] = await conn.query(countQuery, countParams);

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
}

module.exports = CodingCase;
