import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { ClubLogo } from "../../common/components/ClubLogo";
import { useAuth } from "../../context/AuthContext";

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!usuario.trim() || !password) {
      setError("Ingresá tu usuario y contraseña.");
      return;
    }

    setSubmitting(true);
    try {
      await login(usuario.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "No se pudo iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      flexGrow={1}
      px={2}
    >
      <Card sx={{ width: "100%", maxWidth: 420, border: "1px solid rgba(255,255,255,0.08)" }}>
        <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
          <Stack spacing={2.5} component="form" onSubmit={handleSubmit}>
            <Box
              textAlign="center"
              display="flex"
              flexDirection="column"
              alignItems="center"
              position="relative"
            >
              <Box
                sx={{
                  position: "absolute",
                  top: -10,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 190,
                  height: 110,
                  background:
                    "radial-gradient(circle, rgba(217,39,54,0.35) 0%, rgba(30,86,153,0.28) 45%, transparent 72%)",
                  filter: "blur(32px)",
                  pointerEvents: "none",
                  zIndex: 0,
                }}
              />
              <ClubLogo size="md" sx={{ mb: 1.5, position: "relative", zIndex: 1 }} />
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 800,
                  letterSpacing: "2.5px",
                  color: "#8496ad",
                  mb: 0.5,
                }}
              >
                ANDES TALLERES SPORT CLUB
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                Ingreso al Sistema
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Disciplina Futsal · Mendoza
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoFocus
              fullWidth
              autoComplete="username"
            />

            <TextField
              label="Contraseña"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPass((v) => !v)} edge="end" size="small">
                        {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting}
              startIcon={<LogIn size={18} />}
              fullWidth
            >
              {submitting ? "Ingresando..." : "Ingresar"}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
