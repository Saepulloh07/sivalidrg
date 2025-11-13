// backend/services/coding-service/controller/coding.controller.js
const CodingCase = require("../../document-service/model/coding-case.model");
const Document = require("../../document-service/model/document.model");
const Recommendation = require("../model/recommendation.model");
const FinalCode = require("../model/final-code.model");
const InaCbg = require("../model/ina-cbg.model");
const { consumeAiQueue } = require("../../../shared/rabbitmq/consumer");

// Get coding case dengan semua detailnya
exports.getCodingCase = async (req, res) => {
  const { id: coding_case_id } = req.params;

  try {
    const codingCase = await CodingCase.findById(coding_case_id);
    if (!codingCase) {
      return res.status(404).json({ message: "Coding case tidak ditemukan" });
    }

    const recommendations = await Recommendation.findByCodingCaseId(
      coding_case_id
    );
    const finalCodes = await FinalCode.findByCodingCaseId(coding_case_id);
    const inaCbg = await InaCbg.findByCodingCaseId(coding_case_id);

    res.json({
      coding_case: codingCase,
      ai_recommendations: recommendations,
      final_codes: finalCodes,
      ina_cbg: inaCbg,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Assign coder ke case
exports.assignCoder = async (req, res) => {
  const { coding_case_id } = req.params;
  const { coder_id } = req.body;

  try {
    const success = await CodingCase.assignCoder(coding_case_id, coder_id);
    if (!success) {
      return res.status(404).json({ message: "Coding case tidak ditemukan" });
    }

    res.json({ message: "Coder berhasil di-assign" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal assign coder" });
  }
};

// Add atau update final codes
exports.updateFinalCodes = async (req, res) => {
  const { coding_case_id } = req.params;
  const { codes } = req.body; // Array of { code, code_type, description, source }
  const added_by = req.user.id;

  if (!Array.isArray(codes) || codes.length === 0) {
    return res
      .status(400)
      .json({ message: "codes harus array dan tidak boleh kosong" });
  }

  try {
    // Validasi coding case exists
    const codingCase = await CodingCase.findById(coding_case_id);
    if (!codingCase) {
      return res.status(404).json({ message: "Coding case tidak ditemukan" });
    }

    // Hapus kode lama
    await FinalCode.deleteByCodingCaseId(coding_case_id);

    // Tambah kode baru
    const results = await FinalCode.bulkCreate(coding_case_id, codes, added_by);

    res.json({
      message: "Final codes berhasil diperbarui",
      data: results,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal memperbarui final codes" });
  }
};

// Finalize coding (hitung INA-CBG dan finalize case)
exports.finalizeCoding = async (req, res) => {
  const { coding_case_id } = req.params;
  const coder_id = req.user.id;

  try {
    // Get final codes
    const finalCodes = await FinalCode.findByCodingCaseId(coding_case_id);

    if (finalCodes.length === 0) {
      return res.status(400).json({
        message: "Tidak ada kode final. Tambahkan kode terlebih dahulu",
      });
    }

    // Group by code type
    const icd10Codes = finalCodes.filter((c) => c.code_type === "ICD-10");
    const icd9Codes = finalCodes.filter((c) => c.code_type === "ICD-9-CM");

    // Calculate INA-CBG
    const grouperResult = await InaCbg.calculateGrouper(icd10Codes, icd9Codes);

    // Save INA-CBG result
    const inaCbg = await InaCbg.create({
      coding_case_id,
      ...grouperResult,
    });

    // Finalize coding case
    await CodingCase.finalize(coding_case_id);

    // Update document status
    const codingCase = await CodingCase.findById(coding_case_id);
    await Document.updateStatus(codingCase.document_id, "completed");

    res.json({
      message: "Coding berhasil difinalisasi",
      ina_cbg: inaCbg,
      summary: {
        total_icd10: icd10Codes.length,
        total_icd9: icd9Codes.length,
        estimated_tariff: inaCbg.tariff,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal finalisasi coding" });
  }
};

// Get all coding cases (dengan filter)
exports.getAllCodingCases = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, assigned_to } = req.query;

    // Jika bukan admin, filter by assigned_to (current user)
    const filterAssignedTo =
      req.user.role !== "admin" ? req.user.id : assigned_to;

    const result = await CodingCase.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      assigned_to: filterAssignedTo,
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete recommendation
exports.deleteRecommendation = async (req, res) => {
  const { id } = req.params;

  try {
    const success = await Recommendation.deleteById(id);
    if (!success) {
      return res.status(404).json({ message: "Rekomendasi tidak ditemukan" });
    }
    res.json({ message: "Rekomendasi berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menghapus rekomendasi" });
  }
};

// Background worker: consume dari RabbitMQ
exports.startAiWorker = async () => {
  const mockAiResponse = (payload) => {
    const { raw_text } = payload;
    const recs = [];

    // Mock AI logic - detect entities dari text
    const textLower = raw_text.toLowerCase();

    // Cardiovascular
    if (
      textLower.includes("heart failure") ||
      textLower.includes("gagal jantung")
    ) {
      recs.push({
        code: "I50.9",
        code_type: "ICD-10",
        description: "Heart failure, unspecified",
        confidence: 0.95,
        evidence: "Detected: heart failure / gagal jantung",
        highlight_start:
          textLower.indexOf("heart failure") !== -1
            ? textLower.indexOf("heart failure")
            : textLower.indexOf("gagal jantung"),
        highlight_end: null,
      });
    }

    if (
      textLower.includes("acute myocardial infarction") ||
      textLower.includes("ami")
    ) {
      recs.push({
        code: "I21.9",
        code_type: "ICD-10",
        description: "Acute myocardial infarction, unspecified",
        confidence: 0.92,
        evidence: "Detected: acute myocardial infarction",
        highlight_start: textLower.indexOf("acute myocardial infarction"),
        highlight_end: null,
      });
    }

    // Procedures
    if (textLower.includes("stent") || textLower.includes("pemasangan")) {
      recs.push({
        code: "36.06",
        code_type: "ICD-9-CM",
        description: "Insertion of coronary artery stent(s)",
        confidence: 0.88,
        evidence: "Detected: stent insertion procedure",
        highlight_start: textLower.indexOf("stent"),
        highlight_end: null,
      });
    }

    if (textLower.includes("cabg") || textLower.includes("bypass")) {
      recs.push({
        code: "36.1",
        code_type: "ICD-9-CM",
        description: "Bypass anastomosis for heart revascularization",
        confidence: 0.85,
        evidence: "Detected: bypass surgery",
        highlight_start: textLower.indexOf("bypass"),
        highlight_end: null,
      });
    }

    // Respiratory
    if (textLower.includes("pneumonia")) {
      recs.push({
        code: "J18.9",
        code_type: "ICD-10",
        description: "Pneumonia, unspecified organism",
        confidence: 0.9,
        evidence: "Detected: pneumonia",
        highlight_start: textLower.indexOf("pneumonia"),
        highlight_end: null,
      });
    }

    // Default jika tidak ada yang terdeteksi
    if (recs.length === 0) {
      recs.push({
        code: "Z00.0",
        code_type: "ICD-10",
        description: "General medical examination",
        confidence: 0.3,
        evidence: "No specific diagnosis detected",
        highlight_start: null,
        highlight_end: null,
      });
    }

    return recs;
  };

  await consumeAiQueue(async (msg) => {
    const payload = JSON.parse(msg.content.toString());
    const { coding_case_id, document_id, raw_text } = payload;

    console.log(`[AI Worker] Processing coding_case_id: ${coding_case_id}`);

    try {
      // Generate recommendations
      const recommendations = mockAiResponse(payload);

      // Save to database
      await Recommendation.upsert(coding_case_id, recommendations);

      // Update coding case status
      await CodingCase.updateStatus(coding_case_id, "ai_completed");

      // Update document status
      await Document.updateStatus(document_id, "ai_completed");

      console.log(
        `[AI Worker] Completed: ${recommendations.length} recommendations for case ${coding_case_id}`
      );
    } catch (err) {
      console.error(
        `[AI Worker] Error processing case ${coding_case_id}:`,
        err
      );

      // Update status to failed
      await CodingCase.updateStatus(coding_case_id, "failed");
      await Document.updateStatus(document_id, "failed");
    }
  });

  console.log("[AI Worker] Started and listening for jobs...");
};
