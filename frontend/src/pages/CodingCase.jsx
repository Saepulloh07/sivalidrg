import { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Alert,
  Snackbar,
  Box,
  Button,
  Chip,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowBack, Info } from "@mui/icons-material";
import jsPDF from "jspdf";
import Navbar from "../components/common/Navbar";
import DocumentPanel from "../components/coding/DocumentPanel";
import AIRecommendationPanel from "../components/coding/AIRecommendationPanel";
import ValidationPanel from "../components/coding/ValidationPanel";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CodingCase = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [codingCase, setCodingCase] = useState(null);
  const [document, setDocument] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [finalCodes, setFinalCodes] = useState([]);
  const [highlightRanges, setHighlightRanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    fetchCaseData();

    // Poll for AI recommendations if still processing
    const pollInterval = setInterval(() => {
      if (codingCase?.status === "in_progress") {
        fetchRecommendations();
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [id, codingCase?.status]);

  const fetchCaseData = async () => {
    try {
      const response = await api.get(`/coding-cases/${id}`);
      const caseData = response.data;

      setCodingCase(caseData);
      setDocument(caseData.document);

      // Set final codes if available
      if (caseData.final_codes && caseData.final_codes.length > 0) {
        setFinalCodes(caseData.final_codes);
      }

      // Fetch AI recommendations
      await fetchRecommendations();

      // Assign coder if not assigned and user is coder
      if (!caseData.assigned_to && user?.role === "coder") {
        await handleAssignSelf();
      }
    } catch (error) {
      console.error("Error fetching case:", error);
      showSnackbar("Gagal memuat data kasus", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      // Get AI recommendations from coding case
      const response = await api.get(`/coding-cases/${id}`);
      const recs = response.data.ai_recommendations || [];

      setRecommendations(recs);

      // Build highlight ranges from evidence
      const ranges = recs
        .filter((rec) => rec.evidence_start != null && rec.evidence_end != null)
        .map((rec) => ({
          start: rec.evidence_start,
          end: rec.evidence_end,
          id: `highlight-${rec.code}`,
        }));
      setHighlightRanges(ranges);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    }
  };

  const handleAssignSelf = async () => {
    try {
      await api.post(`/coding-cases/${id}/assign`, {
        coder_id: user.id,
      });
      showSnackbar("Kasus berhasil ditugaskan ke Anda", "success");
      fetchCaseData();
    } catch (error) {
      console.error("Error assigning coder:", error);
    }
  };

  const handleAcceptRecommendation = async (rec) => {
    const newCode = {
      code: rec.code,
      description: rec.description,
      code_type: rec.code_type || "ICD-10",
      confidence: rec.confidence,
      source: "ai",
    };

    // Check if already exists
    if (!finalCodes.find((c) => c.code === rec.code)) {
      const updatedCodes = [...finalCodes, newCode];
      setFinalCodes(updatedCodes);

      // Update codes in backend
      await updateCodesInBackend(updatedCodes);

      showSnackbar(`Kode ${rec.code} ditambahkan`, "success");
    } else {
      showSnackbar("Kode sudah ada dalam daftar final", "warning");
    }
  };

  const handleRejectRecommendation = async (rec) => {
    try {
      // Delete recommendation
      await api.delete(`/recommendations/${rec.id}`);

      setRecommendations(recommendations.filter((r) => r.id !== rec.id));
      showSnackbar(`Kode ${rec.code} ditolak`, "info");
    } catch (error) {
      console.error("Error rejecting recommendation:", error);
      showSnackbar("Gagal menolak rekomendasi", "error");
    }
  };

  const handleAddManualCode = async (code) => {
    const updatedCodes = [...finalCodes, code];
    setFinalCodes(updatedCodes);

    await updateCodesInBackend(updatedCodes);

    showSnackbar(`Kode ${code.code} ditambahkan`, "success");
  };

  const handleRemoveCode = async (index) => {
    const removed = finalCodes[index];
    const updatedCodes = finalCodes.filter((_, i) => i !== index);
    setFinalCodes(updatedCodes);

    await updateCodesInBackend(updatedCodes);

    showSnackbar(`Kode ${removed.code} dihapus`, "info");
  };

  const updateCodesInBackend = async (codes) => {
    try {
      await api.put(`/coding-cases/${id}/codes`, {
        codes: codes,
      });
    } catch (error) {
      console.error("Error updating codes:", error);
      showSnackbar("Gagal memperbarui kode", "error");
    }
  };

  const handleSaveFinal = async () => {
    try {
      await api.post(`/coding-cases/${id}/finalize`);
      showSnackbar("Koding final berhasil disimpan!", "success");
      fetchCaseData();
    } catch (error) {
      console.error("Error finalizing:", error);
      showSnackbar("Gagal menyimpan koding final", "error");
    }
  };

  const handleGeneratePDF = () => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(0, 166, 81); // BPJS Green
    doc.text("RESUME MEDIS - KODING ICD", 20, 20);

    // Patient Info
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`No. RM: ${document?.patient?.norm || "-"}`, 20, 35);
    doc.text(`Nama Pasien: ${document?.patient?.name || "-"}`, 20, 42);
    doc.text(
      `Tanggal: ${new Date(document?.created_at).toLocaleDateString("id-ID")}`,
      20,
      49
    );

    // Line separator
    doc.setDrawColor(0, 166, 81);
    doc.setLineWidth(0.5);
    doc.line(20, 55, 190, 55);

    // Final Codes
    doc.setFontSize(13);
    doc.setTextColor(0, 122, 61);
    doc.text("Kode ICD Final:", 20, 65);

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    let yPos = 75;

    finalCodes.forEach((code, idx) => {
      const text = `${idx + 1}. ${code.code} (${code.code_type}) - ${
        code.description
      }`;
      const lines = doc.splitTextToSize(text, 170);

      lines.forEach((line) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        doc.text(line, 25, yPos);
        yPos += 7;
      });

      // Source indicator
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`[${code.source === "ai" ? "AI" : "Manual"}]`, 25, yPos);
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      yPos += 10;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Generated by SIVALIDRG - ${new Date().toLocaleString("id-ID")}`,
      20,
      285
    );

    doc.save(`Resume_${document?.patient?.norm}_${Date.now()}.pdf`);
    showSnackbar("PDF berhasil diunduh!", "success");
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner message="Memuat kasus coding..." />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
        {/* Header */}
        <Box
          mb={3}
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
        >
          <Box>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate("/dashboard")}
              sx={{ mb: 1, fontWeight: 600 }}
            >
              Kembali ke Dashboard
            </Button>
            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
              <Chip
                icon={<Info />}
                label={`Status: ${codingCase?.status || "-"}`}
                color={
                  codingCase?.status === "completed"
                    ? "success"
                    : codingCase?.status === "in_progress"
                    ? "info"
                    : "warning"
                }
                sx={{ fontWeight: 600 }}
              />
              {codingCase?.assigned_coder && (
                <Chip
                  label={`Coder: ${codingCase.assigned_coder.name}`}
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Box>
          </Box>
        </Box>

        {/* 3 Panel Layout */}
        <Grid container spacing={2} sx={{ height: "calc(100vh - 200px)" }}>
          {/* Left Panel - Document */}
          <Grid item xs={12} md={5}>
            <DocumentPanel
              document={document}
              highlightRanges={highlightRanges}
            />
          </Grid>

          {/* Middle Panel - AI Recommendations */}
          <Grid item xs={12} md={4}>
            <AIRecommendationPanel
              recommendations={recommendations}
              onAccept={handleAcceptRecommendation}
              onReject={handleRejectRecommendation}
            />
          </Grid>

          {/* Right Panel - Validation */}
          <Grid item xs={12} md={3}>
            <ValidationPanel
              finalCodes={finalCodes}
              onAdd={handleAddManualCode}
              onRemove={handleRemoveCode}
              onSave={handleSaveFinal}
              onGeneratePDF={handleGeneratePDF}
            />
          </Grid>
        </Grid>
      </Container>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%", fontWeight: 600 }}
          elevation={6}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CodingCase;
