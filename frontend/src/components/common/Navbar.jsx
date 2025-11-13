import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Badge,
} from "@mui/material";
import {
  AccountCircle,
  ExitToApp,
  Dashboard as DashboardIcon,
  CloudUpload,
  People,
  PersonAdd,
  Notifications,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    handleClose();
  };

  return (
    <AppBar
      position="sticky"
      elevation={2}
      sx={{
        background: "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
      }}
    >
      <Toolbar>
        {/* Logo & Title */}
        <Box
          display="flex"
          alignItems="center"
          gap={2}
          sx={{ flexGrow: 1, cursor: "pointer" }}
          onClick={() => navigate("/dashboard")}
        >
          <Box
            sx={{
              width: 45,
              height: 45,
              bgcolor: "white",
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              color: "primary.main",
              fontSize: "1.2rem",
            }}
          >
            SI
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700} letterSpacing={0.5}>
              SIVALIDRG
            </Typography>
            <Typography
              variant="caption"
              sx={{ opacity: 0.9, fontSize: "0.7rem" }}
            >
              Sistem Validasi Resume Medis BPJS Kesehatan
            </Typography>
          </Box>
        </Box>

        {/* Navigation Buttons */}
        {user && (
          <Box display="flex" alignItems="center" gap={1} mr={2}>
            <Button
              color="inherit"
              startIcon={<DashboardIcon />}
              onClick={() => navigate("/dashboard")}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              Dashboard
            </Button>
            <Button
              color="inherit"
              startIcon={<CloudUpload />}
              onClick={() => navigate("/upload")}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              Upload
            </Button>
            <Button
              color="inherit"
              startIcon={<People />}
              onClick={() => navigate("/patients")}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              Pasien
            </Button>
            {isAdmin && (
              <Button
                color="inherit"
                startIcon={<PersonAdd />}
                onClick={() => navigate("/register")}
                sx={{
                  display: { xs: "none", md: "flex" },
                  bgcolor: "rgba(255,255,255,0.15)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
                }}
              >
                Registrasi
              </Button>
            )}
          </Box>
        )}

        {/* Notification */}
        {user && (
          <IconButton color="inherit" sx={{ mr: 1 }}>
            <Badge badgeContent={0} color="error">
              <Notifications />
            </Badge>
          </IconButton>
        )}

        {/* User Menu */}
        {user && (
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                display: { xs: "none", sm: "block" },
                textAlign: "right",
                mr: 1,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                {user.name || user.email}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {user.role === "admin" ? "Administrator" : "Coder"}
              </Typography>
            </Box>
            <IconButton onClick={handleMenu} color="inherit">
              <Avatar
                sx={{
                  bgcolor: "white",
                  color: "primary.main",
                  width: 36,
                  height: 36,
                  fontWeight: 700,
                }}
              >
                {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: { minWidth: 200, mt: 1 },
              }}
            >
              <MenuItem
                onClick={() => {
                  navigate("/dashboard");
                  handleClose();
                }}
              >
                <DashboardIcon fontSize="small" sx={{ mr: 1 }} />
                Dashboard
              </MenuItem>
              <MenuItem
                onClick={() => {
                  navigate("/upload");
                  handleClose();
                }}
              >
                <CloudUpload fontSize="small" sx={{ mr: 1 }} />
                Upload Dokumen
              </MenuItem>
              <MenuItem
                onClick={() => {
                  navigate("/patients");
                  handleClose();
                }}
              >
                <People fontSize="small" sx={{ mr: 1 }} />
                Data Pasien
              </MenuItem>
              {isAdmin && (
                <>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      navigate("/register");
                      handleClose();
                    }}
                    sx={{ color: "primary.main" }}
                  >
                    <PersonAdd fontSize="small" sx={{ mr: 1 }} />
                    Registrasi User
                  </MenuItem>
                </>
              )}
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <ExitToApp fontSize="small" sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
