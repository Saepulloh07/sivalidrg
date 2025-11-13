import { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Breadcrumbs,
  Link,
  Alert,
  TablePagination,
} from "@mui/material";
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  Home,
  People,
  Person,
  Wc,
  Cake,
  Badge as BadgeIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../services/api";

const PatientManagement = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPatients, setTotalPatients] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [formData, setFormData] = useState({
    norm: "",
    name: "",
    gender: "M",
    birth_date: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchPatients();
  }, [page, rowsPerPage, searchTerm]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const response = await api.get("/patients", {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: searchTerm,
        },
      });
      setPatients(response.data.data || []);
      setTotalPatients(response.data.total || 0);
    } catch (error) {
      console.error("Error fetching patients:", error);
      setError("Gagal memuat data pasien");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleOpenDialog = (patient = null) => {
    if (patient) {
      setEditMode(true);
      setCurrentPatient(patient);
      setFormData({
        norm: patient.norm,
        name: patient.name,
        gender: patient.gender,
        birth_date: patient.birth_date?.split("T")[0] || "",
      });
    } else {
      setEditMode(false);
      setCurrentPatient(null);
      setFormData({
        norm: "",
        name: "",
        gender: "M",
        birth_date: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setError("");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    setError("");
    try {
      if (editMode) {
        await api.put(`/patients/${currentPatient.id}`, formData);
        setSuccess("Data pasien berhasil diupdate!");
      } else {
        await api.post("/patients", formData);
        setSuccess("Pasien baru berhasil ditambahkan!");
      }
      handleCloseDialog();
      fetchPatients();

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error saving patient:", err);
      setError(err.response?.data?.message || "Gagal menyimpan data pasien");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus pasien ini?")) {
      try {
        await api.delete(`/patients/${id}`);
        setSuccess("Pasien berhasil dihapus");
        fetchPatients();
        setTimeout(() => setSuccess(""), 3000);
      } catch (error) {
        console.error("Error deleting patient:", error);
        setError("Gagal menghapus pasien");
      }
    }
  };

  if (loading && patients.length === 0) {
    return (
      <>
        <Navbar />
        <LoadingSpinner message="Memuat data pasien..." />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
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
            <People sx={{ mr: 0.5 }} fontSize="small" />
            Manajemen Pasien
          </Typography>
        </Breadcrumbs>

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {error && !openDialog && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Paper
          elevation={3}
          sx={{
            p: 3,
            borderTop: 4,
            borderColor: "primary.main",
          }}
        >
          {/* Header */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
            flexWrap="wrap"
            gap={2}
          >
            <Box>
              <Typography
                variant="h5"
                fontWeight={700}
                color="primary"
                gutterBottom
              >
                Manajemen Data Pasien
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Kelola data pasien untuk sistem koding medis
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenDialog()}
              sx={{
                fontWeight: 700,
                background: "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
              }}
            >
              Tambah Pasien Baru
            </Button>
          </Box>

          {/* Search Bar */}
          <TextField
            fullWidth
            placeholder="Cari pasien (Nama atau No. RM)..."
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="primary" />
                </InputAdornment>
              ),
            }}
          />

          {/* Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "primary.main" }}>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>
                    No. RM
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>
                    Nama Pasien
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>
                    Jenis Kelamin
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>
                    Tanggal Lahir
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: 700 }}>
                    Dokumen
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ color: "white", fontWeight: 700 }}
                  >
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {patients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box py={4}>
                        <People
                          sx={{ fontSize: 60, color: "text.secondary", mb: 1 }}
                        />
                        <Typography color="text.secondary">
                          Tidak ada data pasien
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  patients.map((patient) => (
                    <TableRow
                      key={patient.id}
                      hover
                      sx={{ "&:hover": { bgcolor: "action.hover" } }}
                    >
                      <TableCell>
                        <Typography fontWeight={600} color="primary">
                          {patient.norm}
                        </Typography>
                      </TableCell>
                      <TableCell>{patient.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={
                            patient.gender === "M" ? "Laki-laki" : "Perempuan"
                          }
                          size="small"
                          color={patient.gender === "M" ? "info" : "secondary"}
                          icon={<Wc />}
                        />
                      </TableCell>
                      <TableCell>
                        {patient.birth_date
                          ? new Date(patient.birth_date).toLocaleDateString(
                              "id-ID"
                            )
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${patient.documents_count || 0} dokumen`}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Lihat Dokumen">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() =>
                              navigate(`/patients/${patient.id}/documents`)
                            }
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(patient)}
                          >
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hapus">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(patient.id)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            component="div"
            count={totalPatients}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Baris per halaman:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} dari ${count}`
            }
          />
        </Paper>
      </Container>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Person color="primary" />
            <Typography variant="h6" fontWeight={700}>
              {editMode ? "Edit Data Pasien" : "Tambah Pasien Baru"}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nomor Rekam Medis"
                name="norm"
                value={formData.norm}
                onChange={handleChange}
                required
                disabled={editMode}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nama Lengkap"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Jenis Kelamin"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Wc />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="M">Laki-laki</MenuItem>
                <MenuItem value="F">Perempuan</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tanggal Lahir"
                name="birth_date"
                type="date"
                value={formData.birth_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Cake />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog} variant="outlined">
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{
              fontWeight: 600,
              background: "linear-gradient(90deg, #00A651 0%, #007A3D 100%)",
            }}
          >
            {editMode ? "Update" : "Simpan"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PatientManagement;
