// backend/api-gateway/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const routes = require("./routes");

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));

// Rate limiting: 100 req/min per IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: rateLimit.ipKeyGenerator,
});
app.use("/api/", limiter);

// Routes
app.use("/api", routes);

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "OK", gateway: "running" })
);

// 404
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
});
