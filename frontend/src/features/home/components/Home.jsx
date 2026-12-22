import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  Calendar,
  CalendarCheck,
  ClipboardList,
  ExternalLink,
  LogIn,
  Settings,
  Shield,
  Shirt,
  Trophy,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import apiClient from "../../../api/client";
import { ClubLogo } from "../../../common/components/ClubLogo";
import { useAuth } from "../../../context/AuthContext";

const QuickCard = ({ title, description, to, icon, chip }) => (
  <Card
    sx={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      border: "1px solid",
      borderColor: "divider",
      transition: "border-color 0.2s, transform 0.15s",
      "&:hover": {
        borderColor: "primary.main",
        transform: "translateY(-2px)",
      },
    }}
  >
    <CardActionArea
      component={RouterLink}
      to={to}
      sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
    >
      <CardContent sx={{ flexGrow: 1, p: 2.25 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Box sx={{ color: "secondary.main" }}>{icon}</Box>
          {chip && <Chip label={chip} size="small" variant="outlined" />}
        </Stack>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </CardActionArea>
  </Card>
);

export const HomeComponent = () => {
  const { user, isAuthenticated, isSubComision, isAdmin } = useAuth();
  const [proximos, setProximos] = useState([]);

  useEffect(() => {
    apiClient
      .get("/tools/agenda")
      .then(({ data }) => setProximos((data.partidos || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <Stack spacing={3} flexGrow={1} justifyContent="center" sx={{ pt: { xs: 2, md: 3 } }}>
      <Box
        sx={{
          position: "relative",
          py: { xs: 1.5, md: 2 },
          px: 2,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "2%",
            left: "50%",
            transform: "translateX(-50%)",
            width: { xs: 280, md: 500 },
            height: { xs: 180, md: 270 },
            background:
              "radial-gradient(circle, rgba(217,39,54,0.35) 0%, rgba(30,86,153,0.28) 45%, transparent 72%)",
            filter: { xs: "blur(42px)", md: "blur(55px)" },
            pointerEvents: "none",
            zIndex: 0,
          }}
        />

        <Box sx={{ position: "relative", zIndex: 1, mb: 1.25 }}>
          <ClubLogo
            size="lg"
            sx={{
              height: { xs: 96, md: 118 },
              maxWidth: 150,
              filter: "drop-shadow(0 10px 28px rgba(217, 39, 54, 0.45))",
            }}
          />
        </Box>

        <Typography
          sx={{
            position: "relative",
            zIndex: 1,
            fontSize: "12px",
            fontWeight: 800,
            letterSpacing: "3px",
            color: "text.secondary",
            textTransform: "uppercase",
            mb: 0.5,
          }}
        >
          ANDES TALLERES SPORT CLUB
        </Typography>

        <Typography variant="h5" fontWeight={800} sx={{ position: "relative", zIndex: 1 }} gutterBottom>
          {isAuthenticated
            ? `Bienvenido, ${user.detalle || user.nombre}`
            : "Sistema de Gestión Futsal"}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          maxWidth={620}
          sx={{ position: "relative", zIndex: 1, mb: 2 }}
        >
          Consultá torneos, fixture y clubes participantes, o ingresá con tu usuario para gestionar
          planteles, asistencia, cuotas, pases y cuenta corriente.
        </Typography>

        <Stack
          direction="row"
          spacing={1.5}
          flexWrap="wrap"
          justifyContent="center"
          sx={{ position: "relative", zIndex: 1 }}
        >
          {!isAuthenticated && (
            <Button
              component={RouterLink}
              to="/login"
              variant="contained"
              color="secondary"
              size="small"
              startIcon={<LogIn size={16} />}
            >
              Ingresar al sistema
            </Button>
          )}
          <Button
            component="a"
            href="https://www.facebook.com/atscfutsal"
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            size="small"
            endIcon={<ExternalLink size={15} />}
          >
            Facebook ATSC Futsal
          </Button>
        </Stack>
      </Box>

      {proximos.length > 0 && (
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} mb={1}>
            <Calendar size={18} />
            <Typography variant="subtitle1" fontWeight={700}>
              Próximos Partidos de Talleres
            </Typography>
          </Stack>
          <Grid container spacing={1.5}>
            {proximos.map((p) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={p.id}>
                <Paper variant="outlined" sx={{ p: 1.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Chip label={p.categoria || "Futsal"} size="small" color="primary" variant="outlined" />
                    <Typography variant="caption" color="text.secondary">
                      {p.fecha}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={700} noWrap>
                    {p.local} vs {p.visitante}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Box>
        <Typography variant="subtitle1" fontWeight={700} mb={1.5}>
          Accesos Principales
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickCard
              title="Torneos y Posiciones"
              description="Fixture, resultados de partidos, tabla de posiciones y estadísticas por categoría."
              to="/torneos"
              icon={<Trophy size={26} />}
              chip="Público"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <QuickCard
              title="Clubes"
              description="Directorio de clubes, sedes y equipos inscriptos."
              to="/clubes"
              icon={<Shield size={26} />}
              chip="Público"
            />
          </Grid>

          {isAuthenticated && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Personas y Habilitación"
                  description="Padrón de jugadores, cuerpo técnico, roles y documentación anual."
                  to="/personas"
                  icon={<Users size={26} />}
                  chip="ATSC"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Categorías y Planteles"
                  description="Conformación de categorías, cuerpo técnico y exportación de planillas."
                  to="/categorias"
                  icon={<ClipboardList size={26} />}
                  chip="ATSC"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Asistencia"
                  description="Control de asistencia a entrenamientos y cruce con cuotas sociales."
                  to="/asistencia"
                  icon={<CalendarCheck size={26} />}
                  chip="ATSC"
                />
              </Grid>
            </>
          )}

          {isSubComision && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Cuenta Corriente"
                  description="Movimientos, comprobantes y saldo consolidado con pases."
                  to="/ctacte"
                  icon={<Wallet size={26} />}
                  chip="Subcomisión"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Pases"
                  description="Gestión de pases de jugadores, documentación e imputación."
                  to="/pases"
                  icon={<UserCheck size={26} />}
                  chip="Subcomisión"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <QuickCard
                  title="Juegos de Camisetas"
                  description="Control de indumentaria por categoría, numeración y estado."
                  to="/camisetas"
                  icon={<Shirt size={26} />}
                  chip="Subcomisión"
                />
              </Grid>
            </>
          )}

          {isAdmin && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <QuickCard
                title="Sistema y Usuarios"
                description="Gestión de usuarios, roles, parámetros, mensajes, observaciones y logs."
                to="/sistema"
                icon={<Settings size={26} />}
                chip="Admin"
                disabledLabel="Administrar"
              />
            </Grid>
          )}
        </Grid>
      </Box>
    </Stack>
  );
};
