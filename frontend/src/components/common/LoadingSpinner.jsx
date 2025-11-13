import { Box, CircularProgress, Typography } from "@mui/material";

const LoadingSpinner = ({ message = "Memuat..." }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      gap={2}
      sx={{
        background: "linear-gradient(135deg, #e8f5e9 0%, #e3f2fd 100%)",
      }}
    >
      <CircularProgress
        size={60}
        thickness={4}
        sx={{ color: "primary.main" }}
      />
      <Typography variant="body1" color="text.secondary" fontWeight={500}>
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;
