// backend/scripts/seed-icd.js
const fs = require("fs");
const path = require("path");
const csv = require("csv-parse/sync");
const { pool } = require("../shared/db/mariadb");

const tables = {
  icd10: path.resolve(__dirname, "data/icd10.csv"), // kode,deskripsi
  icd9: path.resolve(__dirname, "data/icd9.csv"), // kode,deskripsi
};

async function seed() {
  const client = await pool.getConnection();
  await client.query("TRUNCATE TABLE icd10");
  await client.query("TRUNCATE TABLE icd9");

  for (const [tbl, file] of Object.entries(tables)) {
    const data = fs.readFileSync(file);
    const records = csv.parse(data, { columns: true, skip_empty_lines: true });
    for (const r of records) {
      await client.query(
        `INSERT INTO ${tbl} (code, description) VALUES (?, ?)`,
        [r.code.trim(), r.description.trim()]
      );
    }
    console.log(`${tbl} seeded: ${records.length} rows`);
  }
  client.release();
  process.exit(0);
}

seed().catch(console.error);
