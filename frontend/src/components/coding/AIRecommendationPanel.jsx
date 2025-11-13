import {
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";
import {
  Psychology,
  Visibility,
  CheckCircle,
  Cancel,
  AutoAwesome,
} from "@mui/icons-material";
import { scrollToHighlight } from "../../utils/highlighter";

const AIRecommendationPanel = ({
  recommendations = [],
  onAccept,
  onReject,
}) => {
  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return "success";
    if (confidence >= 0.6) return "warning";
    return "error";
  };

  const getConfidenceValue = (confidence) => {
    return Math.round(confidence * 100);
  };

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
          borderColor: "secondary.main",
          background: "linear-gradient(135deg, #0071BC 0%, #005A9C 100%)",
          color: "white",
        }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <Psychology />
          <Typography variant="h6" fontWeight={700}>
            Rekomendasi AI
          </Typography>
          <AutoAwesome sx={{ ml: "auto", fontSize: 20 }} />
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.9 }}>
          {recommendations.length} kode terdeteksi oleh sistem AI
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
        {recommendations.length === 0 ? (
          <Box textAlign="center" py={6}>
            <Psychology sx={{ fontSize: 80, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Menunggu Rekomendasi AI
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Sistem sedang menganalisis dokumen...
            </Typography>
          </Box>
        ) : (
          <Box display="flex" flexDirection="column" gap={2}>
            {recommendations.map((rec, index) => (
              <Card
                key={index}
                variant="outlined"
                sx={{
                  transition: "all 0.3s",
                  border: "2px solid",
                  borderColor: "divider",
                  "&:hover": {
                    boxShadow: 6,
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <CardContent>
                  {/* Code Header */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={1.5}
                  >
                    <Box flex={1}>
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        <Typography
                          variant="h6"
                          color="primary"
                          fontWeight={700}
                        >
                          {rec.code}
                        </Typography>
                        <Chip
                          label={rec.code_type || "ICD-10"}
                          size="small"
                          color="info"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        {rec.description}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${getConfidenceValue(rec.confidence)}%`}
                      color={getConfidenceColor(rec.confidence)}
                      size="small"
                      sx={{ fontWeight: 700, minWidth: 60 }}
                    />
                  </Box>

                  <Divider sx={{ my: 1.5 }} />

                  {/* Confidence Bar */}
                  <Box mb={2}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                      fontWeight={600}
                    >
                      Confidence Score
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={getConfidenceValue(rec.confidence)}
                      color={getConfidenceColor(rec.confidence)}
                      sx={{ height: 10, borderRadius: 1 }}
                    />
                  </Box>

                  {/* Evidence */}
                  {rec.evidence && (
                    <Box
                      mt={2}
                      p={1.5}
                      bgcolor="grey.100"
                      borderRadius={1}
                      sx={{
                        cursor: "pointer",
                        transition: "all 0.2s",
                        "&:hover": {
                          bgcolor: "grey.200",
                        },
                      }}
                      onClick={() =>
                        rec.highlight_id && scrollToHighlight(rec.highlight_id)
                      }
                    >
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={0.5}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={600}
                        >
                          Evidence dari Dokumen:
                        </Typography>
                        {rec.highlight_id && (
                          <Tooltip title="Lihat di dokumen">
                            <Visibility fontSize="small" color="primary" />
                          </Tooltip>
                        )}
                      </Box>
                      <Typography
                        variant="body2"
                        fontStyle="italic"
                        color="text.primary"
                      >
                        "{rec.evidence}"
                      </Typography>
                    </Box>
                  )}

                  {/* Action Buttons */}
                  <Box display="flex" gap={1} mt={2}>
                    <Tooltip title="Terima rekomendasi">
                      <IconButton
                        size="small"
                        onClick={() => onAccept(rec)}
                        sx={{
                          flex: 1,
                          border: 2,
                          borderColor: "success.main",
                          color: "success.main",
                          borderRadius: 2,
                          fontWeight: 600,
                          "&:hover": {
                            bgcolor: "success.main",
                            color: "white",
                          },
                        }}
                      >
                        <CheckCircle sx={{ mr: 0.5 }} />
                        Terima
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Tolak rekomendasi">
                      <IconButton
                        size="small"
                        onClick={() => onReject(rec)}
                        sx={{
                          flex: 1,
                          border: 2,
                          borderColor: "error.main",
                          color: "error.main",
                          borderRadius: 2,
                          fontWeight: 600,
                          "&:hover": {
                            bgcolor: "error.main",
                            color: "white",
                          },
                        }}
                      >
                        <Cancel sx={{ mr: 0.5 }} />
                        Tolak
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default AIRecommendationPanel;
