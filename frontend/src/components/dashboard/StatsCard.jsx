import { Card, CardContent, Typography, Box } from "@mui/material";

const StatsCard = ({
  title,
  value,
  icon: Icon,
  color = "primary",
  subtitle,
}) => {
  return (
    <Card
      elevation={3}
      sx={{
        height: "100%",
        background: `linear-gradient(135deg, ${color}.light 0%, ${color}.main 100%)`,
        color: "white",
        transition: "transform 0.3s, box-shadow 0.3s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
        },
      }}
    >
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box flex={1}>
            <Typography
              variant="body2"
              sx={{ opacity: 0.9, fontWeight: 500, mb: 1 }}
            >
              {title}
            </Typography>
            <Typography variant="h3" fontWeight={700} mb={0.5}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              bgcolor: "rgba(255,255,255,0.25)",
              p: 1.5,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon sx={{ fontSize: 40 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
