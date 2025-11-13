import {
  Paper,
  Typography,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Chip,
  Alert,
} from "@mui/material";
import {
  Delete,
  Add,
  Save,
  PictureAsPdf,
  CheckCircle,
} from "@mui/icons-material";
import { useState } from "react";
import ManualCodeSearch from "./ManualCodeSearch";

const ValidationPanel = ({
  finalCodes = [],
  onAdd,
  onRemove,
  onSave,
  onGeneratePDF,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddCode = (icdCode) => {
    onAdd({
      code: icdCode.code,
      description: icdCode.description,
      code_type: icdCode.code_type || "ICD-10",
      source: "manual",
    });
    setShowAddForm(false);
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
          borderColor: "success.main",
          background: "linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)",
          color: "white",
        }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
          <CheckCircle />
          <Typography variant="h6" fontWeight={700}>
            Validasi Koding Final
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.9 }}>
          {finalCodes.length} kode final divalidasi
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
        {/* Add Button/Form */}
        <Box mb={2}>
          {!showAddForm ? (
            <Button
              variant="contained"
              fullWidth
              startIcon={<Add />}
              onClick={() => setShowAddForm(true)}
              sx={{
                bgcolor: "primary.main",
                "&:hover": { bgcolor: "primary.dark" },
                fontWeight: 600,
              }}
            >
              Tambah Kode Manual
            </Button>
          ) : (
            <Box>
              <ManualCodeSearch onSelect={handleAddCode} />
              <Button
                size="small"
                onClick={() => setShowAddForm(false)}
                sx={{ mt: 1 }}
              >
                Batal
              </Button>
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Final Codes List */}
        {finalCodes.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Belum ada kode final
            </Alert>
            <Typography variant="caption" color="text.secondary">
              Terima rekomendasi AI atau tambah kode manual
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {finalCodes.map((code, index) => (
              <ListItem
                key={index}
                sx={{
                  border: 2,
                  borderColor: code.source === "ai" ? "info.light" : "grey.300",
                  borderRadius: 2,
                  mb: 1.5,
                  bgcolor: code.source === "ai" ? "info.lighter" : "grey.50",
                  transition: "all 0.2s",
                  "&:hover": {
                    boxShadow: 3,
                    transform: "translateX(4px)",
                  },
                }}
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={() => onRemove(index)}
                    sx={{
                      color: "error.main",
                      "&:hover": {
                        bgcolor: "error.light",
                        color: "white",
                      },
                    }}
                  >
                    <Delete />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                      <Typography variant="h6" fontWeight={700} color="primary">
                        {code.code}
                      </Typography>
                      <Chip
                        label={code.code_type || "ICD-10"}
                        size="small"
                        color="secondary"
                        sx={{ fontWeight: 600 }}
                      />
                      <Chip
                        label={code.source === "ai" ? "AI" : "Manual"}
                        size="small"
                        color={code.source === "ai" ? "info" : "default"}
                      />
                    </Box>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary">
                      {code.description}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>

      {/* Footer Actions */}
      <Box
        sx={{ p: 2, borderTop: 1, borderColor: "divider", bgcolor: "grey.50" }}
      >
        <Button
          variant="contained"
          fullWidth
          startIcon={<Save />}
          onClick={onSave}
          disabled={finalCodes.length === 0}
          sx={{
            mb: 1,
            bgcolor: "success.main",
            "&:hover": { bgcolor: "success.dark" },
            fontWeight: 700,
            py: 1.2,
          }}
        >
          Simpan Koding Final
        </Button>
        <Button
          variant="outlined"
          fullWidth
          startIcon={<PictureAsPdf />}
          onClick={onGeneratePDF}
          disabled={finalCodes.length === 0}
          sx={{
            fontWeight: 600,
            borderWidth: 2,
            "&:hover": { borderWidth: 2 },
          }}
        >
          Generate Resume PDF
        </Button>
      </Box>
    </Paper>
  );
};

export default ValidationPanel;
