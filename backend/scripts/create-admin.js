// backend/scripts/create-admin.js
require("dotenv").config();
const mariadb = require("mariadb");
const bcrypt = require("bcryptjs");

(async () => {
  const adminData = {
    nip: "ADMIN001",
    name: "Administrator",
    email: "admin@sivalidrg.com",
    password: "admin123",
    role: "admin",
  };

  // Create connection directly
  const conn = await mariadb.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || "medcoder",
  });

  console.log("✅ Connected to database:", process.env.DB_NAME);
  try {
    console.log("🔍 Checking for existing admin...");

    // Periksa apakah NIP atau email sudah ada
    const existingNip = await conn.query(
      "SELECT id, nip, email, password_hash FROM users WHERE nip = ?",
      [adminData.nip]
    );

    if (existingNip && existingNip.length > 0) {
      console.log("⚠️  Admin dengan NIP ini sudah ada:");
      console.log({
        id: existingNip[0].id,
        nip: existingNip[0].nip,
        email: existingNip[0].email,
      });

      // Test password hash
      console.log("\n🔐 Testing password verification...");
      const isMatch = await bcrypt.compare(
        adminData.password,
        existingNip[0].password_hash
      );
      console.log(`Password match: ${isMatch ? "✅ YES" : "❌ NO"}`);

      if (!isMatch) {
        console.log("\n🔄 Password tidak cocok. Updating password...");
        const newHash = await bcrypt.hash(adminData.password, 10);
        await conn.query("UPDATE users SET password_hash = ? WHERE nip = ?", [
          newHash,
          adminData.nip,
        ]);
        console.log("✅ Password berhasil diperbarui!");

        // Verify again
        const verifyMatch = await bcrypt.compare(adminData.password, newHash);
        console.log(
          `Verification after update: ${verifyMatch ? "✅ YES" : "❌ NO"}`
        );
      }

      process.exit(0);
    }

    const existingEmail = await conn.query(
      "SELECT id FROM users WHERE email = ?",
      [adminData.email]
    );

    if (existingEmail && existingEmail.length > 0) {
      console.log("❌ Email sudah digunakan oleh user lain.");
      process.exit(1);
    }

    console.log("\n🔐 Creating new admin account...");

    // Hash password dengan salt rounds yang sama dengan user.model.js
    const password_hash = await bcrypt.hash(adminData.password, 10);

    // Test hash immediately
    const testMatch = await bcrypt.compare(adminData.password, password_hash);
    console.log(`Hash verification test: ${testMatch ? "✅ PASS" : "❌ FAIL"}`);

    // Simpan admin ke database
    const result = await conn.query(
      "INSERT INTO users (nip, name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, ?)",
      [
        adminData.nip,
        adminData.name,
        adminData.email,
        password_hash,
        adminData.role,
        true,
      ]
    );

    console.log("\n✅ Admin berhasil dibuat:");
    console.log({
      id: Number(result.insertId),
      nip: adminData.nip,
      name: adminData.name,
      email: adminData.email,
      role: adminData.role,
    });

    console.log("\n📋 Credentials:");
    console.log(`   NIP: ${adminData.nip}`);
    console.log(`   Password: ${adminData.password}`);
  } catch (err) {
    console.error("❌ Gagal membuat admin:", err);
  } finally {
    await conn.end();
    process.exit(0);
  }
})();
