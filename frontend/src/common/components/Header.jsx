import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ChevronDown,
  KeyRound,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  Moon,
  Sun,
} from "lucide-react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useThemeMode } from "../../context/ThemeModeContext";
import { ChangePasswordDialog } from "../../features/auth/ChangePasswordDialog";
import { ClubLogo } from "./ClubLogo";

const ROLE_LABELS = {
  admin: { label: "Admin", color: "error" },
  subcomision: { label: "Subcomisión", color: "warning" },
  usuario: { label: "Operador", color: "primary" },
  lectura: { label: "Lectura", color: "default" },
};

export const Header = ({ sidebarOpen, onToggleSidebar, onOpenMobileMenu }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();

  const [userAnchor, setUserAnchor] = useState(null);
  const [passOpen, setPassOpen] = useState(false);

  const handleLogout = async () => {
    setUserAnchor(null);
    await logout();
    navigate("/");
  };

  const roleMeta = user ? ROLE_LABELS[user.rol] || ROLE_LABELS.usuario : null;

  return (
    <>
      <AppBar
        position="fixed"
        color="default"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: (theme) =>
            theme.palette.mode === "dark" ? "rgba(10, 21, 36, 0.95)" : "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "none",
        }}
      >
        <Container maxWidth={false} sx={{ px: { xs: 1.5, sm: 2.5 } }}>
          <Toolbar disableGutters sx={{ gap: 1.5, minHeight: { xs: 60, sm: 64 } }}>
            {/* Toggle mobile */}
            <IconButton
              color="inherit"
              edge="start"
              onClick={onOpenMobileMenu}
              aria-label="Abrir menú"
              sx={{ display: { xs: "inline-flex", md: "none" } }}
            >
              <MenuIcon size={22} />
            </IconButton>

            {/* Toggle desktop colapsar/expandir */}
            <IconButton
              color="inherit"
              edge="start"
              onClick={onToggleSidebar}
              aria-label={sidebarOpen ? "Colapsar menú" : "Expandir menú"}
              sx={{ display: { xs: "none", md: "inline-flex" } }}
            >
              <MenuIcon size={22} />
            </IconButton>

            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                textDecoration: "none",
                color: "inherit",
                userSelect: "none",
                mr: { xs: 0.5, sm: 2 },
                minWidth: 0,
              }}
            >
              <ClubLogo size="sm" />
              <Box sx={{ lineHeight: 1.25 }}>
                <Typography
                  sx={{
                    fontSize: { xs: "11px", sm: "13px" },
                    fontWeight: 800,
                    letterSpacing: { xs: "0.8px", sm: "1.5px" },
                    lineHeight: 1.25,
                    color: "text.primary",
                  }}
                >
                  ANDES TALLERES
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    fontSize: { xs: "7px", sm: "8.5px" },
                    color: "text.secondary",
                    letterSpacing: { xs: "1.2px", sm: "2px" },
                    mt: "2px",
                    fontWeight: 600,
                  }}
                >
                  FUTSAL · MENDOZA
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flexGrow: 1 }} />

            <Tooltip title={mode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}>
              <IconButton color="inherit" onClick={toggleMode} size="small" aria-label="Cambiar tema">
                {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </IconButton>
            </Tooltip>

            {!isAuthenticated ? (
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<LogIn size={16} />}
              >
                Ingresar
              </Button>
            ) : (
              <Button
                color="inherit"
                onClick={(e) => setUserAnchor(e.currentTarget)}
                endIcon={<ChevronDown size={16} />}
                sx={{ gap: { xs: 0.5, sm: 1 }, minWidth: 0 }}
              >
                <Typography
                  variant="body2"
                  fontWeight={600}
                  noWrap
                  sx={{ maxWidth: { xs: 95, sm: "none" } }}
                >
                  {user.nombre}
                </Typography>
                {roleMeta && (
                  <Chip
                    label={roleMeta.label}
                    color={roleMeta.color}
                    size="small"
                    sx={{ display: { xs: "none", sm: "inline-flex" } }}
                  />
                )}
              </Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Menú Usuario */}
      <Menu
        anchorEl={userAnchor}
        open={Boolean(userAnchor)}
        onClose={() => setUserAnchor(null)}
      >
        <Box px={2} py={1}>
          <Typography variant="subtitle2">{user?.detalle || user?.nombre}</Typography>
          <Typography variant="caption" color="text.secondary">
            Rol: {roleMeta?.label}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setUserAnchor(null);
            setPassOpen(true);
          }}
          sx={{ gap: 1.5 }}
        >
          <KeyRound size={16} />
          Cambiar contraseña
        </MenuItem>
        <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: "error.main" }}>
          <LogOut size={16} />
          Cerrar sesión
        </MenuItem>
      </Menu>

      <ChangePasswordDialog open={passOpen} onClose={() => setPassOpen(false)} />
    </>
  );
};
