// backend/services/coding-service/model/ina-cbg.model.js
const { pool } = require("../../../shared/db/mariadb");

class InaCbg {
  static async create({ coding_case_id, cbgs_code, cbgs_description, tariff }) {
    const conn = await pool.getConnection();
    try {
      // Check if already exists
      const existing = await conn.query(
        "SELECT id FROM ina_cbg_results WHERE coding_case_id = ?",
        [coding_case_id]
      );

      if (existing.length > 0) {
        // Update existing
        await conn.query(
          `UPDATE ina_cbg_results 
           SET cbgs_code = ?, cbgs_description = ?, tariff = ?, updated_at = NOW()
           WHERE coding_case_id = ?`,
          [cbgs_code, cbgs_description, tariff, coding_case_id]
        );
        return {
          id: existing[0].id,
          coding_case_id,
          cbgs_code,
          cbgs_description,
          tariff,
        };
      } else {
        // Insert new
        const result = await conn.query(
          `INSERT INTO ina_cbg_results 
           (coding_case_id, cbgs_code, cbgs_description, tariff, created_at)
           VALUES (?, ?, ?, ?, NOW())`,
          [coding_case_id, cbgs_code, cbgs_description, tariff]
        );
        return {
          id: Number(result.insertId),
          coding_case_id,
          cbgs_code,
          cbgs_description,
          tariff,
        };
      }
    } finally {
      conn.release();
    }
  }

  static async findByCodingCaseId(coding_case_id) {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(
        "SELECT * FROM ina_cbg_results WHERE coding_case_id = ?",
        [coding_case_id]
      );
      return rows[0] || null;
    } finally {
      conn.release();
    }
  }

  static async delete(coding_case_id) {
    const conn = await pool.getConnection();
    try {
      const result = await conn.query(
        "DELETE FROM ina_cbg_results WHERE coding_case_id = ?",
        [coding_case_id]
      );
      return result.affectedRows > 0;
    } finally {
      conn.release();
    }
  }

  // Mock INA-CBG Grouper
  static async calculateGrouper(icd10Codes, icd9Codes) {
    // Simulasi mapping sederhana berdasarkan kode ICD-10 utama
    let baseCode = "L99"; // Default
    let severity = "1";
    let baseRate = 5000000;

    // Cek diagnosis utama (ICD-10 pertama)
    if (icd10Codes.length > 0) {
      const mainDiag = icd10Codes[0].code;

      // Cardiovascular
      if (mainDiag.startsWith("I")) {
        if (mainDiag.startsWith("I50")) {
          baseCode = "K01"; // Heart failure
          baseRate = 8000000;
        } else if (mainDiag.startsWith("I21")) {
          baseCode = "E02"; // Acute MI
          baseRate = 15000000;
        } else {
          baseCode = "E99"; // Other cardiovascular
          baseRate = 7000000;
        }
      }
      // Respiratory
      else if (mainDiag.startsWith("J")) {
        baseCode = "F01";
        baseRate = 6000000;
      }
      // Digestive
      else if (mainDiag.startsWith("K")) {
        baseCode = "G01";
        baseRate = 5500000;
      }
      // Injury
      else if (mainDiag.startsWith("S") || mainDiag.startsWith("T")) {
        baseCode = "U01";
        baseRate = 4500000;
      }
    }

    // Hitung severity berdasarkan jumlah prosedur
    if (icd9Codes.length >= 3) {
      severity = "3";
    } else if (icd9Codes.length >= 2) {
      severity = "2";
    }

    const severityMultiplier = {
      1: 1.0,
      2: 1.3,
      3: 1.6,
    };

    const finalTariff = Math.round(baseRate * severityMultiplier[severity]);
    const cbgsCode = `${baseCode}-${severity}`;

    return {
      cbgs_code: cbgsCode,
      cbgs_description: `INA-CBG ${baseCode} Tingkat ${severity}`,
      tariff: finalTariff,
    };
  }
}

module.exports = InaCbg;
