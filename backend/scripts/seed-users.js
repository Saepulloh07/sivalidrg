// backend/scripts/seed-users.js
const User = require("../services/auth-service/model/user.model");

(async () => {
  await User.create({
    username: "coder1",
    password: "coder123",
    role: "coder",
  });
  await User.create({
    username: "admin",
    password: "admin2025",
    role: "admin",
  });
  console.log("Default users created");
  process.exit(0);
})();
