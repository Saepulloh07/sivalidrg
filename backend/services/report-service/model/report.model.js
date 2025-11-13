// backend/services/report-service/model/report.model.js
const { pool } = require("../../../shared/db/mariadb");

class Report {
  // 1. Waktu rata-rata pengkodean per kasus
  static async getAverageCodingTime() {
    const conn = await pool.getConnection();
    try {
      const [row] = await conn.query(`
        SELECT 
          AVG(TIMESTAMPDIFF(MINUTE, cc.created_at, cc.finalized_at)) as avg_minutes
        FROM coding_cases cc
        WHERE cc.finalized_at IS NOT NULL
      `);
      return row?.avg_minutes ? Number(row.avg_minutes).toFixed(2) : "0.00";
    } finally {
      conn.release();
    }
  }

  // 2. Tingkat akurasi AI (berdasarkan kesamaan rekomendasi vs final codes)
  static async getAiAccuracy() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          cc.id as coding_case_id,
          (
            SELECT COUNT(DISTINCT ar.code)
            FROM ai_recommendations ar
            WHERE ar.coding_case_id = cc.id
          ) as total_ai_recs,
          (
            SELECT COUNT(DISTINCT fc.code)
            FROM final_codes fc
            WHERE fc.coding_case_id = cc.id
          ) as total_final_codes,
          (
            SELECT COUNT(DISTINCT ar.code)
            FROM ai_recommendations ar
            INNER JOIN final_codes fc ON fc.code = ar.code AND fc.coding_case_id = ar.coding_case_id
            WHERE ar.coding_case_id = cc.id
          ) as matched_codes
        FROM coding_cases cc
        WHERE cc.status = 'completed' AND cc.finalized_at IS NOT NULL
      `);

      if (rows.length === 0) return "0.00";

      let totalAccuracy = 0;
      let validCases = 0;

      rows.forEach((row) => {
        if (row.total_final_codes > 0) {
          const accuracy = (row.matched_codes / row.total_final_codes) * 100;
          totalAccuracy += accuracy;
          validCases++;
        }
      });

      return validCases > 0 ? (totalAccuracy / validCases).toFixed(2) : "0.00";
    } finally {
      conn.release();
    }
  }

  // 3. Rejection Rate (mock: 5% dari total klaim)
  static async getRejectionRate() {
    const conn = await pool.getConnection();
    try {
      const [{ total }] = await conn.query(
        "SELECT COUNT(*) as total FROM coding_cases WHERE status = 'completed'"
      );
      const rejected = Math.floor(Number(total) * 0.05); // Mock 5%

      return {
        total: Number(total),
        rejected,
        rate_percent:
          total > 0 ? ((rejected / total) * 100).toFixed(2) : "0.00",
      };
    } finally {
      conn.release();
    }
  }

  // 4. Top 5 Diagnosis (ICD-10)
  static async getTopDiagnoses() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          fc.code,
          fc.description,
          COUNT(*) as frequency
        FROM final_codes fc
        WHERE fc.code_type = 'ICD-10'
        GROUP BY fc.code, fc.description
        ORDER BY frequency DESC
        LIMIT 5
      `);

      return rows.map((r) => ({
        code: r.code,
        description: r.description,
        frequency: Number(r.frequency),
      }));
    } finally {
      conn.release();
    }
  }

  // 5. Top 5 Procedures (ICD-9-CM)
  static async getTopProcedures() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          fc.code,
          fc.description,
          COUNT(*) as frequency
        FROM final_codes fc
        WHERE fc.code_type = 'ICD-9-CM'
        GROUP BY fc.code, fc.description
        ORDER BY frequency DESC
        LIMIT 5
      `);

      return rows.map((r) => ({
        code: r.code,
        description: r.description,
        frequency: Number(r.frequency),
      }));
    } finally {
      conn.release();
    }
  }

  // 6. Distribusi INA-CBG
  static async getInaCbgDistribution() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          cbgs_code,
          cbgs_description,
          COUNT(*) as frequency,
          AVG(tariff) as avg_tariff
        FROM ina_cbg_results
        GROUP BY cbgs_code, cbgs_description
        ORDER BY frequency DESC
        LIMIT 10
      `);

      return rows.map((r) => ({
        code: r.cbgs_code,
        description: r.cbgs_description,
        frequency: Number(r.frequency),
        avg_tariff: Number(r.avg_tariff).toFixed(0),
      }));
    } finally {
      conn.release();
    }
  }

  // 7. Coder Performance
  static async getCoderPerformance() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          u.id,
          u.name,
          u.nip,
          COUNT(cc.id) as total_cases,
          COUNT(CASE WHEN cc.status = 'completed' THEN 1 END) as completed_cases,
          AVG(TIMESTAMPDIFF(MINUTE, cc.created_at, cc.finalized_at)) as avg_time_minutes
        FROM users u
        LEFT JOIN coding_cases cc ON cc.assigned_to = u.id
        WHERE u.role = 'coder' AND u.is_active = true
        GROUP BY u.id, u.name, u.nip
        ORDER BY completed_cases DESC
        LIMIT 10
      `);

      return rows.map((r) => ({
        coder_id: Number(r.id),
        name: r.name,
        nip: r.nip,
        total_cases: Number(r.total_cases),
        completed_cases: Number(r.completed_cases),
        avg_time_minutes: r.avg_time_minutes
          ? Number(r.avg_time_minutes).toFixed(2)
          : "0.00",
      }));
    } finally {
      conn.release();
    }
  }

  // 8. Case Status Distribution
  static async getCaseStatusDistribution() {
    const conn = await pool.getConnection();
    try {
      const rows = await conn.query(`
        SELECT 
          status,
          COUNT(*) as count
        FROM coding_cases
        GROUP BY status
        ORDER BY count DESC
      `);

      return rows.map((r) => ({
        status: r.status,
        count: Number(r.count),
      }));
    } finally {
      conn.release();
    }
  }

  // 9. Dashboard Summary
  static async getDashboard() {
    const [
      avgTime,
      accuracy,
      rejection,
      topDiag,
      topProc,
      inaCbgDist,
      coderPerf,
      statusDist,
    ] = await Promise.all([
      this.getAverageCodingTime(),
      this.getAiAccuracy(),
      this.getRejectionRate(),
      this.getTopDiagnoses(),
      this.getTopProcedures(),
      this.getInaCbgDistribution(),
      this.getCoderPerformance(),
      this.getCaseStatusDistribution(),
    ]);

    return {
      summary: {
        avg_coding_time_minutes: avgTime,
        ai_accuracy_percent: accuracy,
        rejection_rate_percent: rejection.rate_percent,
        total_completed_cases: rejection.total,
      },
      top_diagnoses: topDiag,
      top_procedures: topProc,
      ina_cbg_distribution: inaCbgDist,
      coder_performance: coderPerf,
      case_status_distribution: statusDist,
    };
  }

  // 10. Monthly Statistics
  static async getMonthlyStats(year, month) {
    const conn = await pool.getConnection();
    try {
      const [stats] = await conn.query(
        `
        SELECT 
          COUNT(*) as total_cases,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
          COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
          AVG(CASE WHEN finalized_at IS NOT NULL 
              THEN TIMESTAMPDIFF(MINUTE, created_at, finalized_at) 
              END) as avg_time
        FROM coding_cases
        WHERE YEAR(created_at) = ? AND MONTH(created_at) = ?
      `,
        [year, month]
      );

      return {
        year: Number(year),
        month: Number(month),
        total_cases: Number(stats.total_cases),
        completed: Number(stats.completed),
        in_progress: Number(stats.in_progress),
        pending: Number(stats.pending),
        avg_time_minutes: stats.avg_time
          ? Number(stats.avg_time).toFixed(2)
          : "0.00",
      };
    } finally {
      conn.release();
    }
  }
}

module.exports = Report;
