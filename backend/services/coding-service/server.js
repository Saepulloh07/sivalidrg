// backend/services/coding-service/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const {
  getCodingCase,
  assignCoder,
  updateFinalCodes,
  finalizeCoding,
  getAllCodingCases,
  deleteRecommendation,
  startAiWorker,
} = require("./controller/coding.controller");

const app = express();
const PORT = process.env.PORT || 3006;

app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.get("/coding-cases", getAllCodingCases);
app.get("/coding-cases/:id", getCodingCase);
app.post("/coding-cases/:coding_case_id/assign", assignCoder);
app.put("/coding-cases/:coding_case_id/codes", updateFinalCodes);
app.post("/coding-cases/:coding_case_id/finalize", finalizeCoding);
app.delete("/recommendations/:id", deleteRecommendation);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", service: "coding-service" })
);

const server = app.listen(PORT, async () => {
  console.log(`Coding Service running on http://localhost:${PORT}`);

  // Start AI worker in background
  try {
    await startAiWorker();
  } catch (err) {
    console.error("Failed to start AI worker:", err);
  }
});

module.exports = server;
