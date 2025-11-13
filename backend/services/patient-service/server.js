// backend/services/patient-service/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { body, query } = require("express-validator");
const {
  getAll,
  getById,
  create,
  update,
  delete: deletePatient,
  syncSimrs,
} = require("./controller/patient.controller");

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors({ origin: "http://localhost:3001" }));
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.get(
  "/patients",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("search").optional().isString(),
  ],
  getAll
);

app.get("/patients/:id", getById);

app.post(
  "/patients",
  [
    body("norm").isLength({ min: 1, max: 20 }).withMessage("NORM wajib diisi"),
    body("name").isLength({ min: 1, max: 150 }).withMessage("Nama wajib diisi"),
    body("gender").isIn(["M", "F"]).withMessage("Gender harus M atau F"),
    body("birth_date").optional().isDate().withMessage("Format tanggal salah"),
  ],
  create
);

app.put(
  "/patients/:id",
  [
    body("norm").optional().isLength({ max: 20 }),
    body("name").optional().isLength({ max: 150 }),
    body("gender").optional().isIn(["M", "F"]),
    body("birth_date").optional().isDate(),
  ],
  update
);

app.delete("/patients/:id", deletePatient);

// SIMRS Sync (mock)
app.post("/simrs/pull", syncSimrs);

// Health
app.get("/health", (req, res) =>
  res.json({ status: "OK", service: "patient-service" })
);

app.listen(PORT, () => {
  console.log(`Patient Service running on http://localhost:${PORT}`);
});
