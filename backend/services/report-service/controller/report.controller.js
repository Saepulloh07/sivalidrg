// backend/services/report-service/controller/report.controller.js
const Report = require("../model/report.model");

exports.getDashboard = async (req, res) => {
  try {
    const dashboard = await Report.getDashboard();
    res.json(dashboard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil laporan dashboard" });
  }
};

exports.getAverageTime = async (req, res) => {
  try {
    const avg = await Report.getAverageCodingTime();
    res.json({ avg_coding_time_minutes: avg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getAiAccuracy = async (req, res) => {
  try {
    const acc = await Report.getAiAccuracy();
    res.json({ ai_accuracy_percent: acc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getRejectionRate = async (req, res) => {
  try {
    const data = await Report.getRejectionRate();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getTopDiagnoses = async (req, res) => {
  try {
    const data = await Report.getTopDiagnoses();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getTopProcedures = async (req, res) => {
  try {
    const data = await Report.getTopProcedures();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getInaCbgDistribution = async (req, res) => {
  try {
    const data = await Report.getInaCbgDistribution();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getCoderPerformance = async (req, res) => {
  try {
    const data = await Report.getCoderPerformance();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getCaseStatusDistribution = async (req, res) => {
  try {
    const data = await Report.getCaseStatusDistribution();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};

exports.getMonthlyStats = async (req, res) => {
  try {
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({
        message: "Parameter year dan month wajib diisi",
      });
    }

    const data = await Report.getMonthlyStats(year, month);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
};
