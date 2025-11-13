//login.jsx
import { useState } from "react";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Login as LoginIcon,
  Visibility,
  VisibilityOff,
  Badge,
  Lock,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(nip, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Login error:", err);

      let errorMessage = "Login gagal. ";
      if (err.code === "ERR_NETWORK") {
        errorMessage += "Server tidak dapat dijangkau. Periksa koneksi Anda.";
      } else if (err.response?.data?.message) {
        errorMessage += err.response.data.message;
      } else {
        errorMessage += "Periksa NIP dan password Anda.";
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #00A651 0%, #007A3D 50%, #0071BC 100%)",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            'url(\'data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\')',
        },
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={10}
          sx={{
            p: 5,
            borderRadius: 3,
            position: "relative",
            zIndex: 1,
            background: "rgba(255,255,255,0.98)",
            backdropFilter: "blur(10px)",
          }}
        >
          {/* Logo Section */}
          <Box textAlign="center" mb={4}>
            <Box
              sx={{
                width: 80,
                height: 80,
                bgcolor: "primary.main",
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                boxShadow: "0 8px 16px rgba(0,166,81,0.3)",
              }}
            >
              <Typography variant="h3" fontWeight={800} color="white">
                SI
              </Typography>
            </Box>
            <Typography
              variant="h4"
              fontWeight={800}
              color="primary"
              gutterBottom
              letterSpacing={1}
            >
              SIVALIDRG
            </Typography>
            <Typography variant="body1" color="text.secondary" fontWeight={500}>
              Sistem Validasi Resume Medis
            </Typography>
            <Typography variant="caption" color="text.secondary">
              BPJS Kesehatan Indonesia
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3, fontWeight: 500 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="NIP (Nomor Induk Pegawai)"
              type="text"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              margin="normal"
              required
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Badge color="primary" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              startIcon={<LoginIcon />}
              disabled={loading}
              sx={{
                py: 1.5,
                fontWeight: 700,
                fontSize: "1rem",
                background: "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
                "&:hover": {
                  background:
                    "linear-gradient(90deg, #007A3D 0%, #005A2D 100%)",
                },
              }}
            >
              {loading ? "Memproses..." : "Login"}
            </Button>
          </form>

          <Box mt={3} p={2} bgcolor="grey.100" borderRadius={2}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={600}
            >
              Kredensial Demo:
            </Typography>
            <Box mt={1}>
              <Typography variant="body2" color="text.primary">
                Admin: <strong>ADMIN001</strong> / admin123
              </Typography>
            </Box>
          </Box>

          <Box textAlign="center" mt={3}>
            <Typography variant="caption" color="text.secondary">
              © 2025 BPJS Kesehatan. All rights reserved.
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
