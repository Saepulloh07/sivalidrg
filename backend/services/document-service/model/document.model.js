// backend/services/document-service/model/document.model.js
const { pool } = require("../../../shared/db/mariadb");

class Document {
  static async create({ patient_id, source, raw_text, upload_by }) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        `INSERT INTO documents (patient_id, source, raw_text, upload_by, status, created_at)
         VALUES (?, ?, ?, ?, 'pending', NOW())`,
        [patient_id, source, raw_text, upload_by]
      );

      return {
        id: Number(result.insertId),
        patient_id,
        source,
        upload_by,
        status: "pending",
      };
    } catch (error) {
      console.error("DB Insert Error:", error);
      throw error;
    } finally {
      conn.release();
    }
  }

  static async findById(id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT d.*, p.norm, p.name as patient_name 
         FROM documents d
         LEFT JOIN patients p ON d.patient_id = p.id
         WHERE d.id = ?`,
        [id]
      );
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async findByPatientId(patient_id, { page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT id, source, status, created_at 
         FROM documents 
         WHERE patient_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [patient_id, limit, offset]
      );

      const [{ total }] = await conn.query(
        "SELECT COUNT(*) as total FROM documents WHERE patient_id = ?",
        [patient_id]
      );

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

  static async updateStatus(id, status) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "UPDATE documents SET status = ? WHERE id = ?",
        [status, id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  static async findAll({ page = 1, limit = 20, status = null, search = "" }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      let query = `
        SELECT d.id, d.patient_id, d.source, d.status, d.created_at,
               p.norm, p.name as patient_name
        FROM documents d
        LEFT JOIN patients p ON d.patient_id = p.id
        WHERE 1=1
      `;
      let countQuery = `SELECT COUNT(*) as total FROM documents d WHERE 1=1`;
      const params = [];
      const countParams = [];

      if (status) {
        query += ` AND d.status = ?`;
        countQuery += ` AND d.status = ?`;
        params.push(status);
        countParams.push(status);
      }

      if (search) {
        const like = `%${search}%`;
        query += ` AND (p.norm LIKE ? OR p.name LIKE ?)`;
        countQuery += ` AND EXISTS (
          SELECT 1 FROM patients p2 
          WHERE p2.id = d.patient_id 
          AND (p2.norm LIKE ? OR p2.name LIKE ?)
        )`;
        params.push(like, like);
        countParams.push(like, like);
      }

      query += ` ORDER BY d.created_at DESC LIMIT ? OFFSET ?`;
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

module.exports = Document;
