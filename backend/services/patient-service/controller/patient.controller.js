// backend/services/patient-service/controller/patient.controller.js
const Patient = require("../model/patient.model");
const { validationResult } = require("express-validator");

exports.getAll = async (req, res) => {
  try {
    const { page, limit, search } = req.query;
    const result = await Patient.findAll({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      search: search || "",
    });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getById = async (req, res) => {
  const { id } = req.params;
  try {
    const patient = await Patient.findById(id);
    if (!patient)
      return res.status(404).json({ message: "Pasien tidak ditemukan" });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({ message: "Pasien berhasil dibuat", data: patient });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "NORM sudah digunakan" });
    }
    res.status(500).json({ message: "Gagal membuat pasien" });
  }
};

exports.update = async (req, res) => {
  const { id } = req.params;
  try {
    const updated = await Patient.update(id, req.body);
    if (!updated)
      return res.status(404).json({ message: "Pasien tidak ditemukan" });
    res.json({ message: "Pasien diperbarui", data: updated });
  } catch (err) {
    res.status(500).json({ message: "Gagal update pasien" });
  }
};

exports.delete = async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await Patient.delete(id);
    if (!deleted)
      return res.status(404).json({ message: "Pasien tidak ditemukan" });
    res.json({ message: "Pasien dihapus" });
  } catch (err) {
    res.status(500).json({ message: "Gagal hapus pasien" });
  }
};

exports.syncSimrs = async (req, res) => {
  try {
    const result = await Patient.syncFromSimrs();
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Sync SIMRS gagal" });
  }
};
