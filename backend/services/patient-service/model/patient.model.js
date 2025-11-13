// backend/services/patient-service/model/patient.model.js
const { pool } = require("../../../shared/db/mariadb");
const { v4: uuidv4 } = require("uuid");

class Patient {
  static async findAll({ page = 1, limit = 20, search = "" }) {
    const offset = (page - 1) * limit;
    const conn = await pool.getConnection();
    try {
      let query = `SELECT id, norm, name, gender, birth_date, created_at 
                   FROM patients`;
      let countQuery = `SELECT COUNT(*) as total FROM patients`;
      const params = [];
      const countParams = [];

      if (search) {
        const like = `%${search}%`;
        query += ` WHERE norm LIKE ? OR name LIKE ?`;
        countQuery += ` WHERE norm LIKE ? OR name LIKE ?`;
        params.push(like, like);
        countParams.push(like, like);
      }

      query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit), offset);

      const [rows] = await conn.query(query, params);
      const [[{ total }]] = await conn.query(countQuery, countParams);

      return { data: rows, pagination: { page, limit, total } };
    } finally {
      conn.release();
    }
  }

  static async findById(id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query("SELECT * FROM patients WHERE id = ?", [
        id,
      ]);
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async create(data) {
    const conn = await pool.getConnection();
    const id = uuidv4();
    try {
      await conn.query(
        `INSERT INTO patients (id, norm, name, gender, birth_date) 
         VALUES (?, ?, ?, ?, ?)`,
        [id, data.norm, data.name, data.gender, data.birth_date || null]
      );
      return { id, ...data };
    } finally {
      conn.release();
    }
  }

  static async update(id, data) {
    const conn = await pool.getConnection();
    try {
      const fields = [];
      const values = [];
      if (data.norm) {
        fields.push("norm = ?");
        values.push(data.norm);
      }
      if (data.name) {
        fields.push("name = ?");
        values.push(data.name);
      }
      if (data.gender) {
        fields.push("gender = ?");
        values.push(data.gender);
      }
      if (data.birth_date) {
        fields.push("birth_date = ?");
        values.push(data.birth_date);
      }

      if (fields.length === 0) return null;

      const sql = `UPDATE patients SET ${fields.join(", ")} WHERE id = ?`;
      values.push(id);

      const result = await conn.query(sql, values);
      return result.affectedRows > 0 ? await this.findById(id) : null;
    } finally {
      conn.release();
    }
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query("DELETE FROM patients WHERE id = ?", [
        id,
      ]);
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  // Mock sync dari SIMRS
  static async syncFromSimrs() {
    // Simulasi data dari SIMRS
    const mockData = [
      {
        norm: "001234",
        name: "Ahmad Santoso",
        gender: "M",
        birth_date: "1985-03-15",
      },
      {
        norm: "001235",
        name: "Siti Nurhaliza",
        gender: "F",
        birth_date: "1990-07-22",
      },
      {
        norm: "001236",
        name: "Budi Setiawan",
        gender: "M",
        birth_date: "1978-11-30",
      },
    ];

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const p of mockData) {
        const exists = await conn.query(
          "SELECT id FROM patients WHERE norm = ?",
          [p.norm]
        );
        if (!exists.length) {
          const id = uuidv4();
          await conn.query(
            `INSERT INTO patients (id, norm, name, gender, birth_date) VALUES (?, ?, ?, ?, ?)`,
            [id, p.norm, p.name, p.gender, p.birth_date]
          );
        }
      }
      await conn.commit();
      return { synced: mockData.length, message: "Sync dari SIMRS selesai" };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

module.exports = Patient;
