// backend/services/document-service/controller/document.controller.js
const multer = require("multer");
const pdfParse = require("pdf-parse");
const Document = require("../model/document.model");
const CodingCase = require("../model/coding-case.model");
const { publishAiJob } = require("../../../shared/rabbitmq/producer");

const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "text/plain"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file PDF atau teks yang diizinkan"));
    }
  },
}).single("file");

exports.uploadDocument = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file && !req.body.text) {
      return res.status(400).json({ message: "File atau teks wajib diisi" });
    }

    const { patient_id, source = "manual_entry" } = req.body;
    const upload_by = req.user.id;

    if (!patient_id) {
      return res.status(400).json({ message: "patient_id wajib diisi" });
    }

    try {
      let raw_text = "";

      if (req.file) {
        const ext = req.file.originalname.split(".").pop().toLowerCase();

        if (ext === "pdf") {
          const data = await pdfParse(req.file.buffer);
          raw_text = data.text;
        } else {
          raw_text = req.file.buffer.toString("utf8");
        }
      } else if (req.body.text) {
        raw_text = req.body.text;
      }

      // Buat document
      const doc = await Document.create({
        patient_id,
        source,
        raw_text,
        upload_by,
      });

      // Buat coding case
      const codingCase = await CodingCase.create({
        document_id: doc.id,
        assigned_to: null, // Will be assigned later
        status: "pending",
      });

      // Kirim ke AI via RabbitMQ
      await publishAiJob({
        coding_case_id: codingCase.id,
        document_id: doc.id,
        patient_id,
        raw_text,
        source,
      });

      // Update document status
      await Document.updateStatus(doc.id, "processing");

      res.status(201).json({
        message: "Dokumen berhasil diunggah dan dikirim ke AI",
        document: doc,
        coding_case: codingCase,
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Gagal mengunggah dokumen" });
    }
  });
};

exports.getByPatient = async (req, res) => {
  const { patient_id } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  if (page < 1 || limit < 1) {
    return res
      .status(400)
      .json({ message: "Parameter page dan limit harus > 0" });
  }

  try {
    const result = await Document.findByPatientId(patient_id, { page, limit });
    res.json(result);
  } catch (error) {
    console.error("Error getByPatient:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getById = async (req, res) => {
  const { id } = req.params;
  try {
    const doc = await Document.findById(id);
    if (!doc) {
      return res.status(404).json({ message: "Dokumen tidak ditemukan" });
    }
    res.json(doc);
  } catch (error) {
    console.error("Error getById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const result = await Document.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      search,
    });
    res.json(result);
  } catch (error) {
    console.error("Error getAll:", error);
    res.status(500).json({ message: "Server error" });
  }
};
