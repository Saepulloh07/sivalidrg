// backend/shared/models/audit-log.model.js
const { pool } = require("../db/mariadb");

class AuditLog {
  static async create({
    user_id,
    action,
    entity_type,
    entity_id,
    old_value = null,
    new_value = null,
  }) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        `INSERT INTO audit_logs 
         (user_id, action, entity_type, entity_id, old_value, new_value, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [
          user_id,
          action,
          entity_type,
          entity_id,
          old_value ? JSON.stringify(old_value) : null,
          new_value ? JSON.stringify(new_value) : null,
        ]
      );

      return {
        id: Number(result.insertId),
        user_id,
        action,
        entity_type,
        entity_id,
      };
    } finally {
      conn.release();
    }
  }

  static async findByEntity(entity_type, entity_id, { page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT al.*, u.name as user_name, u.nip
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         WHERE al.entity_type = ? AND al.entity_id = ?
         ORDER BY al.created_at DESC
         LIMIT ? OFFSET ?`,
        [entity_type, entity_id, limit, offset]
      );

      const [{ total }] = await conn.query(
        `SELECT COUNT(*) as total FROM audit_logs 
         WHERE entity_type = ? AND entity_id = ?`,
        [entity_type, entity_id]
      );

      // Parse JSON fields
      const data = rows.map((row) => ({
        ...row,
        old_value: row.old_value ? JSON.parse(row.old_value) : null,
        new_value: row.new_value ? JSON.parse(row.new_value) : null,
      }));

      return {
        data,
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

  static async findByUser(user_id, { page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        `SELECT * FROM audit_logs
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [user_id, limit, offset]
      );

      const [{ total }] = await conn.query(
        "SELECT COUNT(*) as total FROM audit_logs WHERE user_id = ?",
        [user_id]
      );

      const data = rows.map((row) => ({
        ...row,
        old_value: row.old_value ? JSON.parse(row.old_value) : null,
        new_value: row.new_value ? JSON.parse(row.new_value) : null,
      }));

      return {
        data,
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

  static async findAll({ page = 1, limit = 20, entity_type = null }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      let query = `
        SELECT al.*, u.name as user_name, u.nip
        FROM audit_logs al
        LEFT JOIN users u ON al.user_id = u.id
      `;
      let countQuery = "SELECT COUNT(*) as total FROM audit_logs";
      const params = [];
      const countParams = [];

      if (entity_type) {
        query += " WHERE al.entity_type = ?";
        countQuery += " WHERE entity_type = ?";
        params.push(entity_type);
        countParams.push(entity_type);
      }

      query += " ORDER BY al.created_at DESC LIMIT ? OFFSET ?";
      params.push(limit, offset);

      const rows = await conn.query(query, params);
      const [{ total }] = await conn.query(countQuery, countParams);

      const data = rows.map((row) => ({
        ...row,
        old_value: row.old_value ? JSON.parse(row.old_value) : null,
        new_value: row.new_value ? JSON.parse(row.new_value) : null,
      }));

      return {
        data,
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

module.exports = AuditLog;
