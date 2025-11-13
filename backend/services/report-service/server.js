// backend/services/report-service/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const {
  getDashboard,
  getAverageTime,
  getAiAccuracy,
  getRejectionRate,
  getTopDiagnoses,
  getTopProcedures,
  getInaCbgDistribution,
  getCoderPerformance,
  getCaseStatusDistribution,
  getMonthlyStats,
} = require("./controller/report.controller");

const app = express();
const PORT = process.env.PORT || 3007;

app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.get("/reports/dashboard", getDashboard);
app.get("/reports/avg-time", getAverageTime);
app.get("/reports/ai-accuracy", getAiAccuracy);
app.get("/reports/rejection-rate", getRejectionRate);
app.get("/reports/top-diagnoses", getTopDiagnoses);
app.get("/reports/top-procedures", getTopProcedures);
app.get("/reports/ina-cbg-distribution", getInaCbgDistribution);
app.get("/reports/coder-performance", getCoderPerformance);
app.get("/reports/case-status", getCaseStatusDistribution);
app.get("/reports/monthly-stats", getMonthlyStats);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", service: "report-service" })
);

app.listen(PORT, () => {
  console.log(`Report Service running on http://localhost:${PORT}`);
});
