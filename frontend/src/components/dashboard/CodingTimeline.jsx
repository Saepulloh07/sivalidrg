// frontend/components/dashboard/CodingTimeline.jsx
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  Box,
  Typography,
} from "@mui/material";
import { Visibility, Assignment } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const CodingTimeline = ({ cases = [] }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    const map = {
      completed: "success",
      in_progress: "info",
      pending: "warning",
      failed: "error",
      ai_completed: "secondary",
    };
    return map[status] || "default";
  };

  const getStatusLabel = (status) => {
    const map = {
      completed: "Selesai",
      in_progress: "Dalam Proses",
      pending: "Menunggu",
      failed: "Gagal",
      ai_completed: "AI Selesai",
    };
    return map[status] || status;
  };

  return (
    <TableContainer component={Paper} elevation={2}>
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
              Tanggal
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: 700 }}>
              Status
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: 700 }}>
              Coder
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: 700 }}>
              Kode Final
            </TableCell>
            <TableCell align="center" sx={{ color: "white", fontWeight: 700 }}>
              Aksi
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cases.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center">
                <Box py={4}>
                  <Assignment
                    sx={{ fontSize: 60, color: "text.secondary", mb: 1 }}
                  />
                  <Typography color="text.secondary">
                    Tidak ada data kasus coding
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            cases.map((caseItem) => (
              <TableRow
                key={caseItem.id}
                hover
                sx={{ "&:hover": { bgcolor: "action.hover" } }}
                onClick={() => navigate(`api/coding/${caseItem.id}`)}
              >
                <TableCell fontWeight={600}>
                  {caseItem.patient?.norm || "-"}
                </TableCell>
                <TableCell>{caseItem.patient?.name || "-"}</TableCell>
                <TableCell>
                  {new Date(caseItem.created_at).toLocaleDateString("id-ID")}
                </TableCell>
                <TableCell>
                  <Chip
                    label={getStatusLabel(caseItem.status)}
                    color={getStatusColor(caseItem.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {caseItem.assigned_coder?.name || (
                    <Typography variant="caption" color="text.secondary">
                      Belum ditugaskan
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={`${caseItem.final_codes?.length || 0} kode`}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                  <Tooltip title="Lihat Detail">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/coding/${caseItem.id}`)}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default CodingTimeline;
