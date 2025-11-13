// backend/services/auth-service/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const {
  login,
  refresh,
  register,
  getProfile,
  updateUser,
  getAllUsers,
} = require("./controller/auth.controller");
const authMiddleware = require("../../api-gateway/middleware/auth");

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json());

// Public routes
app.post("/login", login);
app.post("/refresh", refresh);

// Protected routes
app.get("/profile", authMiddleware, getProfile);
app.post("/register", authMiddleware, register);
app.put("/users/:id", authMiddleware, updateUser);
app.get("/users", authMiddleware, getAllUsers);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", service: "auth-service" })
);

app.listen(PORT, () => {
  console.log(`Auth Service running on http://localhost:${PORT}`);
});
