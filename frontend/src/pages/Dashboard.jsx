// frontend/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Paper,
  Alert,
} from "@mui/material";
import {
  Assessment,
  CheckCircle,
  Speed,
  Add,
  TrendingUp,
  Error,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import StatsCard from "../components/dashboard/StatsCard";
import CodingTimeline from "../components/dashboard/CodingTimeline";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { reportService } from "../services/report";
import { codingService } from "../services/coding";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardRes, casesRes] = await Promise.all([
        reportService.getDashboard(),
        codingService.getCodingCases({ page: 1, limit: 10 }),
      ]);

      setStats(dashboardRes);
      setCases(casesRes.data || []);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Gagal memuat data dashboard. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner message="Memuat dashboard..." />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
          flexWrap="wrap"
          gap={2}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={700}
              color="primary"
              gutterBottom
            >
              Dashboard SIVALIDRG
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Monitoring dan analisis koding medis secara real-time
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<Add />}
            onClick={() => navigate("/upload")}
            sx={{
              fontWeight: 700,
              px: 3,
              background: "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
              "&:hover": {
                background: "linear-gradient(90deg, #007A3D 0%, #005A2D 100%)",
              },
            }}
          >
            Upload Dokumen Baru
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {/* Stats Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Total Kasus Selesai"
              value={stats?.summary?.total_completed_cases || 0}
              icon={Assessment}
              color="primary"
              subtitle="Kasus telah difinalisasi"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Akurasi AI"
              value={`${stats?.summary?.ai_accuracy_percent || 0}%`}
              icon={CheckCircle}
              color="success"
              subtitle="Kecocokan rekomendasi AI"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Waktu Rata-rata"
              value={`${stats?.summary?.avg_coding_time_minutes || 0} menit`}
              icon={Speed}
              color="info"
              subtitle="Per kasus selesai"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Tingkat Rejection"
              value={`${stats?.summary?.rejection_rate_percent || 0}%`}
              icon={Error}
              color="warning"
              subtitle="Mock BPJS rejection"
            />
          </Grid>
        </Grid>

        {/* Case Status Summary */}
        <Grid container spacing={3} mb={4}>
          {stats?.case_status_distribution?.map((item) => {
            const colors = {
              completed: { bg: "#e8f5e9", icon: "success" },
              in_progress: { bg: "#e3f2fd", icon: "info" },
              pending: { bg: "#fff3e0", icon: "warning" },
              failed: { bg: "#ffebee", icon: "error" },
            };

            const config = colors[item.status] || colors.pending;

            return (
              <Grid item xs={12} sm={6} md={3} key={item.status}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    background: `linear-gradient(135deg, ${config.bg} 0%, ${config.bg} 100%)`,
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <TrendingUp
                      sx={{ fontSize: 40, color: `${config.icon}.main` }}
                    />
                    <Box>
                      <Typography
                        variant="h6"
                        fontWeight={700}
                        color={`${config.icon}.dark`}
                      >
                        {item.count}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.status === "completed"
                          ? "Selesai"
                          : item.status === "in_progress"
                          ? "Dalam Proses"
                          : item.status === "pending"
                          ? "Menunggu"
                          : "Gagal"}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Recent Cases */}
        <Paper
          elevation={3}
          sx={{ p: 3, borderTop: 4, borderColor: "primary.main" }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Box>
              <Typography variant="h6" fontWeight={700} color="primary">
                Riwayat Koding Terbaru
              </Typography>
              <Typography variant="caption" color="text.secondary">
                10 kasus terbaru dari sistem
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate("api/patients")}
              sx={{ fontWeight: 600 }}
            >
              Lihat Semua
            </Button>
          </Box>
          <CodingTimeline cases={cases} />
        </Paper>
      </Container>
    </>
  );
};

export default Dashboard;
