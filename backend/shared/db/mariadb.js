// backend/shared/db/mariadb.js
const mariadb = require("mariadb");
require("dotenv").config();

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  acquireTimeout: 30000,
});

async function testConnection() {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log("MariaDB connected");
  } catch (err) {
    console.error("MariaDB connection error:", err);
    process.exit(1);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { pool, testConnection };
