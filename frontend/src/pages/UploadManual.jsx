import { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Grid,
  MenuItem,
  Breadcrumbs,
  Link,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import {
  CloudUpload,
  Send,
  Home,
  Description,
  Person,
  CalendarToday,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import api from "../services/api";

const UploadManual = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    source: "manual_entry",
    text: "",
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoadingPatients(true);
    try {
      const response = await api.get("/patients?limit=100");
      setPatients(response.data.data || []);
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    // Clear text if file is selected
    if (selectedFile) {
      setFormData({ ...formData, text: "" });
    }
  };

  const handlePatientSelect = (event, value) => {
    setSelectedPatient(value);
    setFormData({
      ...formData,
      patient_id: value?.id || "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.patient_id) {
      setError("Silakan pilih pasien terlebih dahulu");
      return;
    }

    if (!file && !formData.text) {
      setError("Silakan upload file atau masukkan teks dokumen");
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append("patient_id", formData.patient_id);
      submitData.append("source", formData.source);

      if (file) {
        submitData.append("file", file);
      } else {
        submitData.append("text", formData.text);
      }

      const response = await api.post("/documents", submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Dokumen berhasil diupload dan sedang diproses!");

      // Navigate to coding case after 1.5 seconds
      setTimeout(() => {
        navigate(`/coding/${response.data.coding_case.id}`);
      }, 1500);
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err.response?.data?.message || "Gagal mengupload dokumen. Coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <Link
            underline="hover"
            color="inherit"
            href="/dashboard"
            sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
            onClick={(e) => {
              e.preventDefault();
              navigate("/dashboard");
            }}
          >
            <Home sx={{ mr: 0.5 }} fontSize="small" />
            Dashboard
          </Link>
          <Typography
            color="text.primary"
            sx={{ display: "flex", alignItems: "center" }}
          >
            <CloudUpload sx={{ mr: 0.5 }} fontSize="small" />
            Upload Dokumen
          </Typography>
        </Breadcrumbs>

        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderTop: 4,
            borderColor: "primary.main",
          }}
        >
          {/* Header */}
          <Box mb={4}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <CloudUpload color="primary" sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700} color="primary">
                Upload Dokumen Resume Medis
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Upload dokumen untuk diproses oleh AI Coding System
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Patient Selection */}
              <Grid item xs={12}>
                <Autocomplete
                  options={patients}
                  getOptionLabel={(option) => `${option.norm} - ${option.name}`}
                  loading={loadingPatients}
                  value={selectedPatient}
                  onChange={handlePatientSelect}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Pilih Pasien"
                      required
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <Person sx={{ mr: 1, color: "text.secondary" }} />
                            {params.InputProps.startAdornment}
                          </>
                        ),
                        endAdornment: (
                          <>
                            {loadingPatients ? (
                              <CircularProgress color="inherit" size={20} />
                            ) : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {option.norm}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.name} -{" "}
                          {option.gender === "M" ? "Laki-laki" : "Perempuan"}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                />
              </Grid>

              {/* Source Selection */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Sumber Dokumen"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="manual_entry">Manual Entry</MenuItem>
                  <MenuItem value="simrs">SIMRS</MenuItem>
                </TextField>
              </Grid>

              {/* File Upload */}
              <Grid item xs={12}>
                <Box
                  sx={{
                    border: 2,
                    borderColor: file ? "success.main" : "divider",
                    borderStyle: "dashed",
                    borderRadius: 2,
                    p: 4,
                    textAlign: "center",
                    bgcolor: file ? "success.lighter" : "grey.50",
                    transition: "all 0.3s",
                  }}
                >
                  <Description
                    sx={{
                      fontSize: 60,
                      color: file ? "success.main" : "text.secondary",
                      mb: 2,
                    }}
                  />
                  <Typography variant="body1" gutterBottom fontWeight={600}>
                    Upload File PDF atau TXT
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    mb={2}
                  >
                    Atau masukkan teks manual di bawah
                  </Typography>
                  <Button
                    variant="contained"
                    component="label"
                    sx={{ fontWeight: 600 }}
                  >
                    Pilih File
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      hidden
                      onChange={handleFileChange}
                    />
                  </Button>
                  {file && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                      File terpilih: <strong>{file.name}</strong>
                    </Alert>
                  )}
                </Box>
              </Grid>

              {/* Text Input Alternative */}
              <Grid item xs={12}>
                <Typography
                  variant="body2"
                  align="center"
                  color="text.secondary"
                  my={2}
                >
                  <strong>ATAU</strong>
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Teks Resume Medis"
                  name="text"
                  value={formData.text}
                  onChange={handleChange}
                  multiline
                  rows={12}
                  placeholder="Paste teks resume medis di sini...

Contoh:
ANAMNESIS:
Pasien datang dengan keluhan nyeri dada sejak 2 jam yang lalu...

PEMERIKSAAN FISIK:
- TD: 140/90 mmHg
- Nadi: 98 x/menit
..."
                  disabled={!!file}
                  sx={{
                    "& .MuiInputBase-root": {
                      fontFamily: "monospace",
                      fontSize: "0.9rem",
                    },
                  }}
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<Send />}
                  disabled={
                    loading || (!file && !formData.text) || !formData.patient_id
                  }
                  sx={{
                    py: 1.5,
                    fontWeight: 700,
                    fontSize: "1rem",
                    background:
                      "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
                    "&:hover": {
                      background:
                        "linear-gradient(90deg, #007A3D 0%, #005A2D 100%)",
                    },
                  }}
                >
                  {loading ? "Memproses..." : "Upload & Proses dengan AI"}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
    </>
  );
};

export default UploadManual;
