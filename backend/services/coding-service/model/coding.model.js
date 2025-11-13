// backend/services/coding-service/model/coding.model.js
const { pool } = require("../../../shared/db/mariadb");
const { v4: uuidv4 } = require("uuid");

class Coding {
  static async finalize({ document_id, coder_id, icd10_codes, icd9_codes }) {
    const conn = await pool.getConnection();
    const id = uuidv4();
    try {
      // Simulasi INA-CBG grouper (akan di-trigger nanti)
      const ina_cbg = await this.mockGrouper(icd10_codes, icd9_codes);

      await conn.query(
        `INSERT INTO codings 
         (id, document_id, coder_id, icd10_codes, icd9_codes, ina_cbg)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id,
          document_id,
          coder_id,
          JSON.stringify(icd10_codes),
          JSON.stringify(icd9_codes),
          JSON.stringify(ina_cbg),
        ]
      );

      return { id, ina_cbg };
    } finally {
      conn.release();
    }
  }

  static async findByDocumentId(document_id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        "SELECT * FROM codings WHERE document_id = ? ORDER BY finalized_at DESC LIMIT 1",
        [document_id]
      );
      if (!rows[0]) return null;
      const row = rows[0];
      row.icd10_codes = JSON.parse(row.icd10_codes);
      row.icd9_codes = JSON.parse(row.icd9_codes);
      row.ina_cbg = JSON.parse(row.ina_cbg);
      return row;
    } finally {
      conn.release();
    }
  }

  // Mock INA-CBG Grouper
  static async mockGrouper(icd10_codes, icd9_codes) {
    // Simulasi mapping sederhana
    const base = icd10_codes.includes("I50.9") ? "K01" : "L99";
    const severity = icd9_codes.length > 1 ? "3" : "1";
    return {
      code: `${base}-${severity}`,
      description: `INA-CBG ${base} Tingkat ${severity}`,
      estimasi_biaya: 5000000 + (Math.random() * 10000000).toFixed(0),
    };
  }
}

module.exports = Coding;
