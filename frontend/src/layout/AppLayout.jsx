import { useMemo, useState } from "react";
import {
  Box,
  Container,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CalendarCheck,
  ClipboardList,
  FileText,
  Home,
  Settings,
  Shield,
  Shirt,
  Trophy,
  Upload,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Link as RouterLink, Outlet, useLocation } from "react-router-dom";
import { ClubLogo } from "../common/components/ClubLogo";
import { Header } from "../common/components/Header";
import { useAuth } from "../context/AuthContext";

const DRAWER_WIDTH = 240;
const DRAWER_COLLAPSED = 64;

export const AppLayout = () => {
  const { isAuthenticated, isAdmin, isSubComision, canViewCuotas } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navGroups = useMemo(
    () => [
      {
        title: "Público",
        items: [
          { label: "Inicio", path: "/", icon: <Home size={18} /> },
          { label: "Clubes", path: "/clubes", icon: <Shield size={18} /> },
          { label: "Torneos", path: "/torneos", icon: <Trophy size={18} /> },
        ],
      },
      ...(isAuthenticated
        ? [
            {
              title: "ATSC",
              items: [
                { label: "Asistencia", path: "/asistencia", icon: <CalendarCheck size={18} /> },
                ...(canViewCuotas
                  ? [{ label: "Cuotas", path: "/cuotas", icon: <Wallet size={18} /> }]
                  : []),
                { label: "Categorías", path: "/categorias", icon: <ClipboardList size={18} /> },
                { label: "Personas", path: "/personas", icon: <Users size={18} /> },
              ],
            },
          ]
        : []),
      ...(isSubComision
        ? [
            {
              title: "Subcomisión",
              items: [
                { label: "Subcomisión", path: "/notas", icon: <FileText size={18} /> },
                { label: "Camisetas", path: "/camisetas", icon: <Shirt size={18} /> },
                { label: "Cta Cte", path: "/ctacte", icon: <Wallet size={18} /> },
                { label: "Pases", path: "/pases", icon: <UserCheck size={18} /> },
              ],
            },
          ]
        : []),
      ...(isAdmin
        ? [
            {
              title: "Sistema",
              items: [
                { label: "Sistema", path: "/sistema", icon: <Settings size={18} /> },
                { label: "Equipos", path: "/equipos", icon: <Shield size={18} /> },
                { label: "Importar", path: "/importar", icon: <Upload size={18} /> },
              ],
            },
          ]
        : []),
    ],
    [isAuthenticated, isSubComision, isAdmin, canViewCuotas]
  );

  const renderDrawerContent = (collapsed, onItemClick) => (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", overflowX: "hidden" }}>
      <Toolbar sx={{ minHeight: { xs: 60, sm: 64 } }} />
      <Divider />

      <Box sx={{ flexGrow: 1, overflowY: "auto", pb: 6 }}>
        {navGroups.map((group) => (
          <List
            key={group.title}
            dense
            subheader={
              !collapsed ? (
                <ListSubheader component="div" sx={{ bgcolor: "transparent", lineHeight: "28px" }}>
                  {group.title}
                </ListSubheader>
              ) : null
            }
          >
            {group.items.map((item) => {
              const btn = (
                <ListItemButton
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  selected={location.pathname === item.path}
                  onClick={onItemClick}
                  sx={{
                    justifyContent: collapsed ? "center" : "flex-start",
                    px: collapsed ? 1.5 : 2,
                    minHeight: 40,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: collapsed ? 0 : 34,
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {!collapsed && <ListItemText primary={item.label} />}
                </ListItemButton>
              );

              return collapsed ? (
                <Tooltip key={item.path} title={item.label} placement="right">
                  {btn}
                </Tooltip>
              ) : (
                btn
              );
            })}
          </List>
        ))}
      </Box>
    </Box>
  );

  const currentWidth = sidebarOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
      }}
    >
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onOpenMobileMenu={() => setMobileOpen(true)}
      />

      <Box sx={{ display: "flex", flexGrow: 1 }}>
        {/* Drawer móvil (temporal) */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              bgcolor: (theme) => (theme.palette.mode === "dark" ? "#0a1524" : "#ffffff"),
              borderRight: "1px solid",
              borderColor: "divider",
            },
          }}
        >
          {renderDrawerContent(false, () => setMobileOpen(false))}
        </Drawer>

        {/* Drawer escritorio (empuja el contenido) */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            width: currentWidth,
            flexShrink: 0,
            transition: "width 0.2s ease",
            "& .MuiDrawer-paper": {
              width: currentWidth,
              boxSizing: "border-box",
              bgcolor: (theme) => (theme.palette.mode === "dark" ? "#0a1524" : "#ffffff"),
              borderRight: "1px solid",
              borderColor: "divider",
              transition: "width 0.2s ease",
              overflowX: "hidden",
            },
          }}
        >
          {renderDrawerContent(!sidebarOpen, undefined)}
        </Drawer>

        {/* Contenido principal */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 60, sm: 64 } }} />
          <Container
            maxWidth={false}
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              px: { xs: 1.5, sm: 3 },
              pt: { xs: 2, sm: 2.5 },
              pb: { xs: 7, sm: 6.5 },
            }}
          >
            <Outlet />
          </Container>
        </Box>
      </Box>

      {/* Pie fijo */}
      <Box
        component="footer"
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: (theme) => theme.zIndex.drawer + 1,
          py: 0.75,
          px: 2,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: (theme) =>
            theme.palette.mode === "dark" ? "rgba(10, 21, 36, 0.95)" : "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(12px)",
          color: "text.secondary",
        }}
      >
        <Container maxWidth={false} sx={{ px: { xs: 1, sm: 2 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <ClubLogo size="sm" sx={{ height: 24, maxWidth: 28 }} />
              <Typography
                sx={{
                  fontSize: { xs: "10px", sm: "11px" },
                  fontWeight: 800,
                  letterSpacing: "1.2px",
                  color: "text.primary",
                  whiteSpace: "nowrap",
                }}
              >
                ANDES TALLERES{" "}
                <Box
                  component="span"
                  sx={{
                    display: { xs: "none", sm: "inline" },
                    fontSize: "9px",
                    color: "text.secondary",
                    fontWeight: 600,
                    letterSpacing: "1.4px",
                  }}
                >
                  · SPORT CLUB MENDOZA
                </Box>
              </Typography>
            </Stack>

            <Typography
              variant="caption"
              sx={{
                fontSize: { xs: "9.5px", sm: "11px" },
                letterSpacing: "0.8px",
                textAlign: "right",
                whiteSpace: "nowrap",
              }}
            >
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                ORGULLO AZULGRANA DESDE 1933 ·{" "}
              </Box>
              FUTSAL ATSC
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};
