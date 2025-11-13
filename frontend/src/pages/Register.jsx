import { useState } from "react";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  MenuItem,
  Breadcrumbs,
  Link,
} from "@mui/material";
import {
  PersonAdd,
  Save,
  ArrowBack,
  Home,
  Badge,
  Email,
  Lock,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import { authService } from "../services/auth";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nip: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "coder",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      await authService.register(registerData);

      setSuccess("User berhasil didaftarkan!");
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        err.response?.data?.message || "Gagal mendaftarkan user. Coba lagi."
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
            <PersonAdd sx={{ mr: 0.5 }} fontSize="small" />
            Registrasi User Baru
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
              <PersonAdd color="primary" sx={{ fontSize: 32 }} />
              <Typography variant="h5" fontWeight={700} color="primary">
                Registrasi User Baru
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Tambahkan user baru ke sistem (Admin Only)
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
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="NIP (Nomor Induk Pegawai)"
                  name="nip"
                  value={formData.nip}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <Badge sx={{ mr: 1, color: "text.secondary" }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nama Lengkap"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <Email sx={{ mr: 1, color: "text.secondary" }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  helperText="Minimal 6 karakter"
                  InputProps={{
                    startAdornment: (
                      <Lock sx={{ mr: 1, color: "text.secondary" }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Konfirmasi Password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <Lock sx={{ mr: 1, color: "text.secondary" }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  helperText="Pilih role untuk user ini"
                >
                  <MenuItem value="admin">Administrator</MenuItem>
                  <MenuItem value="coder">Coder</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" gap={2}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<Save />}
                    disabled={loading}
                    fullWidth
                    sx={{
                      py: 1.5,
                      fontWeight: 700,
                      background:
                        "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
                    }}
                  >
                    {loading ? "Menyimpan..." : "Simpan User"}
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/dashboard")}
                    sx={{ minWidth: 150, fontWeight: 600 }}
                  >
                    Kembali
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
    </>
  );
};

export default Register;
