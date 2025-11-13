import { useState, useEffect } from "react";
import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  Typography,
  Chip,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import api from "../../services/api";

const ManualCodeSearch = ({ onSelect, label = "Cari Kode ICD" }) => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    let timer;

    if (inputValue.length >= 2) {
      timer = setTimeout(async () => {
        setLoading(true);
        try {
          // Mock ICD search - replace with actual API endpoint
          const mockResults = [
            {
              code: "A09",
              description:
                "Gastroenteritis dan kolitis infeksius atau tidak spesifik",
              code_type: "ICD-10",
            },
            {
              code: "I21.9",
              description: "Acute myocardial infarction, unspecified",
              code_type: "ICD-10",
            },
            {
              code: "I50.9",
              description: "Heart failure, unspecified",
              code_type: "ICD-10",
            },
            {
              code: "J18.9",
              description: "Pneumonia, unspecified organism",
              code_type: "ICD-10",
            },
            {
              code: "E11.9",
              description: "Type 2 diabetes mellitus without complications",
              code_type: "ICD-10",
            },
            {
              code: "36.06",
              description: "Insertion of coronary artery stent(s)",
              code_type: "ICD-9-CM",
            },
          ]
            .filter(
              (item) =>
                item.code.toLowerCase().includes(inputValue.toLowerCase()) ||
                item.description
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
            )
            .slice(0, 10);

          setOptions(mockResults);
        } catch (error) {
          console.error("Error searching ICD:", error);
          setOptions([]);
        } finally {
          setLoading(false);
        }
      }, 300);
    } else {
      setOptions([]);
    }

    return () => clearTimeout(timer);
  }, [inputValue]);

  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      getOptionLabel={(option) => `${option.code} - ${option.description}`}
      filterOptions={(x) => x}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      onChange={(event, value) => {
        if (value) {
          onSelect(value);
          setInputValue("");
        }
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          variant="outlined"
          fullWidth
          InputProps={{
            ...params.InputProps,
            startAdornment: <Search sx={{ color: "text.secondary", mr: 1 }} />,
            endAdornment: (
              <>
                {loading ? (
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
          <Box width="100%">
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Typography variant="body2" fontWeight={700} color="primary">
                {option.code}
              </Typography>
              <Chip
                label={option.code_type}
                size="small"
                color="secondary"
                sx={{ fontWeight: 600, fontSize: "0.7rem" }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              {option.description}
            </Typography>
          </Box>
        </Box>
      )}
      noOptionsText={
        inputValue.length < 2
          ? "Ketik minimal 2 karakter untuk mencari"
          : "Tidak ada hasil ditemukan"
      }
    />
  );
};

export default ManualCodeSearch;
