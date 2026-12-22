import { Alert, Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { ArrowLeft, Construction } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

export const ModulePlaceholderPage = ({ title, phase, description }) => {
  return (
    <Box maxWidth={680} mx="auto" mt={4}>
      <Card sx={{ border: "1px solid rgba(255,255,255,0.08)" }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={2.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Construction size={32} />
              <Chip label={phase} color="secondary" size="small" />
            </Stack>
            <Typography variant="h5" fontWeight={700}>
              {title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {description}
            </Typography>
            <Alert severity="info">
              Este módulo forma parte del plan de migración progresiva y se habilitará en la{" "}
              <strong>{phase}</strong>.
            </Alert>
            <Box>
              <Button component={RouterLink} to="/" startIcon={<ArrowLeft size={16} />} variant="outlined">
                Volver al inicio
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
