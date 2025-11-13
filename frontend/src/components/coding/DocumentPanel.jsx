import { Paper, Typography, Box, Chip } from "@mui/material";
import { Description, CalendarToday, Person } from "@mui/icons-material";
import { highlightText } from "../../utils/highlighter";

const DocumentPanel = ({ document, highlightRanges = [] }) => {
  if (!document) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 3,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)",
        }}
      >
        <Box textAlign="center">
          <Description sx={{ fontSize: 80, color: "text.secondary", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Tidak ada dokumen
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Silakan pilih kasus untuk melihat dokumen
          </Typography>
        </Box>
      </Paper>
    );
  }

  const highlightedParts = highlightText(document.text || "", highlightRanges);

  return (
    <Paper
      elevation={3}
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2.5,
          borderBottom: 2,
          borderColor: "primary.main",
          background: "linear-gradient(135deg, #00A651 0%, #007A3D 100%)",
          color: "white",
        }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Description />
          <Typography variant="h6" fontWeight={700}>
            Dokumen Resume Medis
          </Typography>
        </Box>

        {/* Patient Info */}
        <Box display="flex" gap={3} mt={2} flexWrap="wrap">
          <Box display="flex" alignItems="center" gap={0.5}>
            <Person fontSize="small" />
            <Typography variant="body2">
              {document.patient?.name || "-"}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <Description fontSize="small" />
            <Typography variant="body2">
              RM: {document.patient?.norm || "-"}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <CalendarToday fontSize="small" />
            <Typography variant="body2">
              {new Date(document.created_at).toLocaleDateString("id-ID")}
            </Typography>
          </Box>
        </Box>

        <Box mt={1.5}>
          <Chip
            label={document.source === "simrs" ? "SIMRS" : "Manual Entry"}
            size="small"
            sx={{
              bgcolor: "rgba(255,255,255,0.25)",
              color: "white",
              fontWeight: 600,
            }}
          />
        </Box>
      </Box>

      {/* Document Content */}
      <Box
        sx={{
          p: 3,
          flex: 1,
          overflow: "auto",
          bgcolor: "#fafafa",
          fontFamily: "monospace",
          fontSize: "0.95rem",
          lineHeight: 1.9,
          whiteSpace: "pre-wrap",
          border: "1px solid #e0e0e0",
        }}
      >
        {highlightedParts.map((part, index) =>
          part.highlighted ? (
            <span
              key={index}
              id={part.id}
              style={{
                backgroundColor: "#fff59d",
                padding: "3px 5px",
                borderRadius: "3px",
                fontWeight: 500,
                transition: "background-color 0.3s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              {part.text}
            </span>
          ) : (
            <span key={index}>{part.text}</span>
          )
        )}
      </Box>
    </Paper>
  );
};

export default DocumentPanel;
