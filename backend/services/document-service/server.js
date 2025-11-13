// backend/services/document-service/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const {
  uploadDocument,
  getByPatient,
  getById,
  getAll,
} = require("./controller/document.controller");

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Routes
app.post("/documents", uploadDocument);
app.get("/documents", getAll);
app.get("/documents/patient/:patient_id", getByPatient);
app.get("/documents/:id", getById);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", service: "document-service" })
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Document Service → http://localhost:${PORT}`);
  try {
    const { connect } = require("../../shared/rabbitmq/producer");
    await connect();
  } catch (e) {
    console.error("RabbitMQ connect failed:", e.message);
  }
});
