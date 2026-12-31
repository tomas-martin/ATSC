import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Ban,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  LineChart as LineChartIcon,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Trophy,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link as RouterLink } from "react-router-dom";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatFechaLabel } from "../../utils/playoffLabels";

const BallIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polygon points="12 7 16 10 14.5 15 9.5 15 8 10" />
    <line x1="12" y1="2" x2="12" y2="7" />
    <line x1="21.5" y1="9" x2="16" y2="10" />
    <line x1="18" y1="20" x2="14.5" y2="15" />
    <line x1="6" y1="20" x2="9.5" y2="15" />
    <line x1="2.5" y1="9" x2="8" y2="10" />
  </svg>
);

const WhistleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 14a5 5 0 1 0 9.9-1H21v-3h-8.1A5 5 0 0 0 3 14Z" />
    <circle cx="8" cy="14" r="1.5" fill="currentColor" />
    <path d="M11 7V5" />
  </svg>
);

const shortTorneoLabel = (nombre, fecha) => {
  const n = String(nombre || "").toUpperCase();
  const yr = String(fecha || "").slice(-2);
  if (n.includes("HONOR")) return `DH ${yr}`;
  if (n.includes("CAMPEON") && n.includes("NACIONAL")) return `CCN ${yr}`;
  if (n.includes("CAMPEON")) return `CC ${yr}`;
  if (n.includes("APERTURA")) return `AP ${yr}`;
  if (n.includes("CLAUSURA")) return `CL ${yr}`;
  if (n.includes("COPA") && n.includes("MEND")) return `CM ${yr}`;
  if (n.includes("ANUAL")) return `AN ${yr}`;
  if (n.includes("NACIONAL")) return `NA ${yr}`;
  const clean = String(nombre || "").trim().slice(0, 5);
  return `${clean} ${yr}`.trim();
};

const RIVAL_METRIC_META = {
  gol: { label: "Goles", color: "#10B981" },
  pj: { label: "PJ", color: "#1E5699" },
  amarilla: { label: "Amarillas", color: "#F59E0B" },
  falta: { label: "Faltas", color: "#D92736" },
};

const JugadorProgTooltip = ({ active, payload, discMode = "totales" }) => {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <Paper
      elevation={6}
      sx={{
        p: 1.25,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        minWidth: 195,
      }}
    >
      <Stack spacing={0.35}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.2 }}>
            {d.tooltipTitle}
          </Typography>
          {Number(d.campeonatos) > 0 && <Trophy size={13} color="#F59E0B" />}
        </Stack>
        {d.tooltipSub && (
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {d.tooltipSub}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary">
          PJ: <strong>{d.pj}</strong> · Goles: <strong style={{ color: "#10B981" }}>{d.gol}</strong> ({d.golPj}/PJ)
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {discMode === "prom" ? (
            <>
              AM: <strong style={{ color: "#F59E0B" }}>{d.amPj}/PJ</strong> · AZ: <strong style={{ color: "#3B82F6" }}>{d.azPj}/PJ</strong> · FAL: <strong>{d.falPj}/PJ</strong>
            </>
          ) : (
            <>
              AM: <strong style={{ color: "#F59E0B" }}>{d.amarilla}</strong> · AZ: <strong style={{ color: "#3B82F6" }}>{d.azul}</strong> · FAL: <strong>{d.falta}</strong> · SUSP: <strong style={{ color: "#EF4444" }}>{d.suspendido}</strong>
            </>
          )}
        </Typography>
      </Stack>
    </Paper>
  );
};

const TopRivalTooltip = ({ active, payload, metric }) => {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const meta = RIVAL_METRIC_META[metric] || RIVAL_METRIC_META.gol;
  return (
    <Paper
      elevation={6}
      sx={{
        p: 1.15,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        minWidth: 170,
      }}
    >
      <Typography variant="caption" fontWeight={800} display="block" mb={0.3}>
        {d.nombre}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block">
        {meta.label}: <strong style={{ color: meta.color }}>{d[metric]}</strong>
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
        {d.pj} PJ · {d.gol} G · {d.amarilla} AM · {d.falta} FAL
      </Typography>
    </Paper>
  );
};

export const JugadorHistorialDialog = ({ open, personaId, onClose }) => {
  const { isAdmin } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [anioFiltro, setAnioFiltro] = useState("");
  const [catFiltro, setCatFiltro] = useState([]);
  const [torneoSearch, setTorneoSearch] = useState("");
  const [kpiModal, setKpiModal] = useState(null);
  const [rivalPage, setRivalPage] = useState(0);
  const [rivalFiltro, setRivalFiltro] = useState(null);
  const [expandedTorneoId, setExpandedTorneoId] = useState(null);
  const [viewMode, setViewMode] = useState("lista");
  const [progGroupBy, setProgGroupBy] = useState("anio");
  const [discMode, setDiscMode] = useState("totales");
  const [rivalMetric, setRivalMetric] = useState("gol");

  useEffect(() => {
    if (!open || !personaId) return;
    setError("");
    setAnioFiltro("");
    setCatFiltro([]);
    setTorneoSearch("");
    setKpiModal(null);
    setRivalFiltro(null);
    setExpandedTorneoId(null);
    setViewMode("lista");
    setProgGroupBy("anio");
    setDiscMode("totales");
    setRivalMetric("gol");
    apiClient
      .get(`/planilla/jugador/${personaId}/historial`)
      .then(({ data: res }) => setData(res))
      .catch((err) => setError(err.response?.data?.error || "Error cargando historial"));
  }, [open, personaId]);

  const list = useMemo(() => data?.porTorneo || [], [data]);
  const categorias = Array.from(new Set(list.map((t) => String(t.categoria || "")).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "es")
  );

  const filtered = useMemo(() => {
    const q = torneoSearch.trim().toLowerCase();
    const qAnio = anioFiltro.trim();
    return list.filter((t) => {
      if (qAnio && !String(t.torneoFecha || "").includes(qAnio)) return false;
      if (catFiltro.length > 0 && !catFiltro.includes(String(t.categoria))) return false;
      if (q && !String(t.torneoNombre || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [list, anioFiltro, catFiltro, torneoSearch]);

  const progSeries = useMemo(() => {
    if (progGroupBy === "anio") {
      const yearMap = new Map();
      for (const t of filtered) {
        const y = String(t.torneoFecha || "S/A");
        if (!yearMap.has(y)) {
          yearMap.set(y, {
            label: y,
            tooltipTitle: `Año ${y}`,
            torneos: 0,
            campeonatos: 0,
            pj: 0,
            gol: 0,
            amarilla: 0,
            azul: 0,
            falta: 0,
            suspendido: 0,
          });
        }
        const row = yearMap.get(y);
        row.torneos += 1;
        row.campeonatos += Number(t.esCampeon) === 1 ? 1 : 0;
        row.pj += Number(t.pj || 0);
        row.gol += Number(t.gol || 0);
        row.amarilla += Number(t.amarilla || 0);
        row.azul += Number(t.azul || 0);
        row.falta += Number(t.falta || 0);
        row.suspendido += Number(t.suspendido || 0);
      }
      return Array.from(yearMap.values())
        .sort((a, b) => a.label.localeCompare(b.label))
        .map((r) => ({
          ...r,
          tooltipSub: `${r.torneos} ${r.torneos === 1 ? "torneo" : "torneos"}${r.campeonatos > 0 ? ` · ${r.campeonatos} ${r.campeonatos === 1 ? "título" : "títulos"}` : ""}`,
          golPj: r.pj > 0 ? Number((r.gol / r.pj).toFixed(2)) : 0,
          amPj: r.pj > 0 ? Number((r.amarilla / r.pj).toFixed(2)) : 0,
          azPj: r.pj > 0 ? Number((r.azul / r.pj).toFixed(2)) : 0,
          falPj: r.pj > 0 ? Number((r.falta / r.pj).toFixed(2)) : 0,
        }));
    }

    const stageOrder = (nombre) => {
      const n = String(nombre || "").toUpperCase();
      if (n.includes("APERTURA")) return 1;
      if (n.includes("CLAUSURA")) return 2;
      if (n.includes("ANUAL")) return 3;
      return 2;
    };
    const sorted = [...filtered].sort(
      (a, b) =>
        String(a.torneoFecha || "").localeCompare(String(b.torneoFecha || "")) ||
        stageOrder(a.torneoNombre) - stageOrder(b.torneoNombre) ||
        Number(a.torneoId) - Number(b.torneoId)
    );
    const seen = new Map();
    return sorted.map((t) => {
      const base = shortTorneoLabel(t.torneoNombre, t.torneoFecha);
      const count = (seen.get(base) || 0) + 1;
      seen.set(base, count);
      const label = count > 1 ? `${base} (${count})` : base;
      const pj = Number(t.pj || 0);
      const gol = Number(t.gol || 0);
      const amarilla = Number(t.amarilla || 0);
      const azul = Number(t.azul || 0);
      const falta = Number(t.falta || 0);
      const suspendido = Number(t.suspendido || 0);
      return {
        label,
        tooltipTitle: `${t.torneoNombre} (${t.torneoFecha})`,
        tooltipSub: t.categoria || "-",
        campeonatos: Number(t.esCampeon) === 1 ? 1 : 0,
        pj,
        gol,
        amarilla,
        azul,
        falta,
        suspendido,
        golPj: pj > 0 ? Number((gol / pj).toFixed(2)) : 0,
        amPj: pj > 0 ? Number((amarilla / pj).toFixed(2)) : 0,
        azPj: pj > 0 ? Number((azul / pj).toFixed(2)) : 0,
        falPj: pj > 0 ? Number((falta / pj).toFixed(2)) : 0,
      };
    });
  }, [filtered, progGroupBy]);

  const filteredIds = new Set(filtered.map((t) => t.torneoId));
  const rivalMap = new Map();
  for (const r of data?.porRival || []) {
    if (!filteredIds.has(r.torneoId) || !r.rivalNombre) continue;
    const key = r.rivalId || r.rivalNombre;
    if (!rivalMap.has(key)) {
      rivalMap.set(key, {
        key,
        id: r.rivalId,
        nombre: r.rivalNombre,
        escudo: r.rivalEscudo,
        pj: 0,
        gol: 0,
        amarilla: 0,
        azul: 0,
        falta: 0,
        suspendido: 0,
      });
    }
    const entry = rivalMap.get(key);
    entry.pj += Number(r.pj || 0);
    entry.gol += Number(r.gol || 0);
    entry.amarilla += Number(r.amarilla || 0);
    entry.azul += Number(r.azul || 0);
    entry.falta += Number(r.falta || 0);
    entry.suspendido += Number(r.suspendido || 0);
  }
  const rivales = Array.from(rivalMap.values());

  const totales = filtered.reduce(
    (acc, t) => ({
      campeonatos: acc.campeonatos + (Number(t.esCampeon) ? 1 : 0),
      pj: acc.pj + Number(t.pj || 0),
      gol: acc.gol + Number(t.gol || 0),
      amarilla: acc.amarilla + Number(t.amarilla || 0),
      azul: acc.azul + Number(t.azul || 0),
      falta: acc.falta + Number(t.falta || 0),
      suspendido: acc.suspendido + Number(t.suspendido || 0),
    }),
    { campeonatos: 0, pj: 0, gol: 0, amarilla: 0, azul: 0, falta: 0, suspendido: 0 }
  );

  const initials = data
    ? `${(data.persona.apellido || "")[0] || ""}${(data.persona.nombre || "")[0] || ""}`.toUpperCase()
    : "";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            height: { xs: "94vh", sm: "90vh", lg: "92vh" },
            maxHeight: "94vh",
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 2,
          background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexShrink: 0,
        }}
      >
        <Avatar
          src={personaId ? apiUrl(`personas/${personaId}/foto`) : undefined}
          sx={{ width: 52, height: 52, bgcolor: "rgba(255,255,255,0.2)", fontWeight: 800 }}
        >
          {initials}
        </Avatar>
        <Box minWidth={0} flex={1}>
          <Typography variant="h6" fontWeight={800} noWrap>
            {data ? `${data.persona.apellido}, ${data.persona.nombre}` : "Historial del Jugador"}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.9 }}>
            {filtered.length} {filtered.length === 1 ? "torneo" : "torneos"} registrados
          </Typography>
        </Box>
      </Box>

      <DialogContent dividers sx={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {error && <Alert severity="error" sx={{ mb: 2, flexShrink: 0 }}>{error}</Alert>}

        {data && (
          <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(4, 1fr)", sm: "repeat(7, 1fr)" },
                gap: { xs: 0.75, sm: 1.25 },
                flexShrink: 0,
                pt: 1,
              }}
            >
              {[
                ["titulos", "Títulos", totales.campeonatos, "warning.main", false, <Trophy size={14} key="i" />],
                ["pj", "PJ", totales.pj, "primary.main", false, <CalendarCheck size={14} key="i" />],
                ["gol", "Goles", totales.gol, "success.main", true, <BallIcon key="i" />],
                ["amarilla", "Amarillas", totales.amarilla, "warning.main", true, <Square size={13} fill="#F59E0B" color="#F59E0B" key="i" />],
                ["azul", "Azules", totales.azul, "primary.main", true, <Square size={13} fill="#3B82F6" color="#3B82F6" key="i" />],
                ["falta", "Faltas", totales.falta, "text.primary", true, <WhistleIcon key="i" />],
                ["suspendido", "Susp.", totales.suspendido, "error.main", true, <Ban size={14} key="i" />],
              ].map(([key, lbl, val, color, showAvg, icon]) => (
                <Paper
                  key={lbl}
                  variant="outlined"
                  onClick={() => {
                    setRivalPage(0);
                    setRivalFiltro(null);
                    setExpandedTorneoId(null);
                    setKpiModal({ key, lbl, val, icon });
                  }}
                  sx={{
                    p: { xs: 0.75, sm: 1.25 },
                    minHeight: { xs: 76, sm: 96 },
                    textAlign: "center",
                    borderRadius: 2.5,
                    bgcolor: "action.hover",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    transition: "border-color 0.15s, transform 0.15s, box-shadow 0.15s",

                    "&:hover": {
                      borderColor: "primary.main",
                      transform: "translateY(-3px)",
                      boxShadow: "0 4px 12px rgba(30, 86, 153, 0.18)",
                    },
                  }}
                >
                  <Stack direction="row" spacing={0.35} alignItems="center" justifyContent="center" sx={{ color }}>
                    {icon}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={700}
                      sx={{ fontSize: { xs: "0.62rem", sm: "0.75rem" } }}
                      noWrap
                    >
                      {lbl}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    color={color}
                    sx={{ my: { xs: 0.25, sm: 0.5 }, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
                  >
                    {val}
                  </Typography>
                  <Box sx={{ minHeight: { xs: 14, sm: 16 } }}>
                    {showAvg && totales.pj > 0 && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: { xs: "0.58rem", sm: "0.68rem" }, fontWeight: 600 }}
                      >
                        {(val / totales.pj).toFixed(2)} / PJ
                      </Typography>
                    )}
                  </Box>
                </Paper>
              ))}
            </Box>

            <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap sx={{ flexShrink: 0 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                <Button
                  size="small"
                  variant={filtersOpen ? "contained" : "outlined"}
                  startIcon={<SlidersHorizontal size={16} />}
                  onClick={() => setFiltersOpen((v) => !v)}
                >
                  {filtersOpen ? "Ocultar filtros" : "Filtros"}
                </Button>
                {!filtersOpen && torneoSearch.trim() && (
                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={`Torneo: ${torneoSearch.trim()}`}
                    onDelete={() => setTorneoSearch("")}
                    sx={{ fontWeight: 600 }}
                  />
                )}
                {!filtersOpen && anioFiltro.trim() && (
                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={`Año: ${anioFiltro.trim()}`}
                    onDelete={() => setAnioFiltro("")}
                    sx={{ fontWeight: 600 }}
                  />
                )}
                {!filtersOpen && catFiltro.length > 0 && (
                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={`Cat: ${catFiltro.join(", ")}`}
                    onDelete={() => setCatFiltro([])}
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
              >
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={viewMode}
                  onChange={(_, v) => {
                    if (v) setViewMode(v);
                  }}
                  sx={{ height: 28 }}
                >
                  <ToggleButton
                    value="lista"
                    sx={{ px: 1.1, gap: 0.5, fontSize: "0.72rem", fontWeight: 700 }}
                  >
                    <LayoutGrid size={13} />
                    Lista
                  </ToggleButton>

                  <ToggleButton
                    value="progresion"
                    sx={{ px: 1.1, gap: 0.5, fontSize: "0.72rem", fontWeight: 700 }}
                  >
                    <LineChartIcon size={13} />
                    Progresión
                  </ToggleButton>
                </ToggleButtonGroup>

                {viewMode === "progresion" && (
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={progGroupBy}
                    onChange={(_, v) => {
                      if (v) setProgGroupBy(v);
                    }}
                    sx={{ height: 28 }}
                  >
                    <ToggleButton
                      value="anio"
                      sx={{ px: 1.2, fontSize: "0.72rem", fontWeight: 700 }}
                    >
                      Por Año
                    </ToggleButton>

                    <ToggleButton
                      value="torneo"
                      sx={{ px: 1.2, fontSize: "0.72rem", fontWeight: 700 }}
                    >
                      Por Torneo
                    </ToggleButton>
                  </ToggleButtonGroup>
                )}
              </Stack>
            </Stack>

            <Collapse in={filtersOpen} sx={{ flexShrink: 0 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                <TextField
                  size="small"
                  placeholder="Buscar torneo..."
                  value={torneoSearch}
                  onChange={(e) => setTorneoSearch(e.target.value)}
                  sx={{ flex: 2 }}
                />
                <Stack direction="row" spacing={1} sx={{ flex: { sm: 2 }, width: "100%", minWidth: 0 }} alignItems="center">
                  <TextField
                    size="small"
                    label="Año"
                    placeholder="Ej: 2025"
                    value={anioFiltro}
                    onChange={(e) => setAnioFiltro(e.target.value)}
                    sx={{ width: { xs: 88, sm: 100 }, flexShrink: 0 }}
                  />
                  <FormControl size="small" sx={{ flex: 1, minWidth: 0 }}>
                    <InputLabel shrink>Categoría</InputLabel>
                    <Select
                      multiple
                      displayEmpty
                      label="Categoría"
                      value={catFiltro}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCatFiltro(typeof val === "string" ? val.split(",") : val);
                      }}
                      renderValue={(selected) =>
                        !selected || selected.length === 0 ? "Todas" : selected.join(", ")
                      }
                    >
                      {categorias.map((c) => (
                        <MenuItem key={c} value={c}>
                          <Checkbox size="small" checked={catFiltro.includes(c)} />
                          <ListItemText primary={c} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Tooltip title="Limpiar filtros">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setTorneoSearch("");
                        setAnioFiltro("");
                        setCatFiltro([]);
                      }}
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1.5,
                        px: 1,
                        height: 40,
                        flexShrink: 0,
                      }}
                    >
                      <RotateCcw size={16} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </Collapse>

            {viewMode === "progresion" ? (
              <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
                {progSeries.length === 0 ? (
                  <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                    <Typography color="text.secondary">Sin datos para graficar con los filtros actuales</Typography>
                  </Paper>
                ) : (() => {
                  const cursorFill =
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.08)"
                      : "rgba(30, 86, 153, 0.08)";
                  const topRivales = rivales
                    .filter((r) => Number(r[rivalMetric] || 0) > 0)
                    .sort((a, b) => Number(b[rivalMetric] || 0) - Number(a[rivalMetric] || 0))
                    .slice(0, 8)
                    .map((r) => ({
                      ...r,
                      shortNombre: String(r.nombre || "").length > 18 ? `${String(r.nombre).slice(0, 17)}…` : r.nombre,
                    }));
                  const rivalMeta = RIVAL_METRIC_META[rivalMetric] || RIVAL_METRIC_META.gol;

                  return (
                    <Stack spacing={1.5}>


                      {/* 1. Goles + Goles/PJ */}
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                        <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Goles (barras) y Promedio Goles/PJ (línea)
                        </Typography>
                        <Box sx={{ width: "100%", height: 195 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart
                              data={progSeries}
                              syncId="jug-prog"
                              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                              <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={{ stroke: theme.palette.divider }}
                                tickLine={false}
                              />
                              <YAxis
                                yAxisId="left"
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <YAxis
                                yAxisId="right"
                                orientation="right"
                                tick={{ fontSize: 10.5, fill: theme.palette.text.secondary }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <RechartsTooltip cursor={{ fill: cursorFill, radius: 6 }} content={<JugadorProgTooltip />} />
                              <Bar yAxisId="left" dataKey="gol" fill="#10B981" radius={[5, 5, 0, 0]} maxBarSize={36}>
                                {progSeries.map((entry, idx) => (
                                  <Cell
                                    key={`gol-cell-${entry.label}-${idx}`}
                                    fill={Number(entry.campeonatos) > 0 ? "#F59E0B" : "#10B981"}
                                  />
                                ))}
                              </Bar>
                              <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="golPj"
                                stroke="#1E5699"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: "#1E5699", stroke: theme.palette.background.paper, strokeWidth: 1.5 }}
                                activeDot={{ r: 6 }}
                              />
                            </ComposedChart>
                          </ResponsiveContainer>
                        </Box>
                      </Paper>

                      {/* 2. Participación: PJ y Suspensiones */}
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                        <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Participación — PJ y Suspensiones
                        </Typography>
                        <Box sx={{ width: "100%", height: 155 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={progSeries}
                              syncId="jug-prog"
                              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                              <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={{ stroke: theme.palette.divider }}
                                tickLine={false}
                              />
                              <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <RechartsTooltip cursor={{ fill: cursorFill, radius: 6 }} content={<JugadorProgTooltip />} />
                              <Bar dataKey="pj" name="PJ" fill="#1E5699" radius={[5, 5, 0, 0]} maxBarSize={32} />
                              <Bar dataKey="suspendido" name="Susp." fill="#EF4444" radius={[5, 5, 0, 0]} maxBarSize={32} />
                            </BarChart>
                          </ResponsiveContainer>
                        </Box>
                      </Paper>

                      {/* 3. Disciplina: AM, AZ, FAL */}
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap mb={0.5}>
                          <Typography variant="caption" fontWeight={800} color="text.secondary">
                            Disciplina — Amarillas, Azules y Faltas ({discMode === "totales" ? "Totales" : "Promedio / PJ"})
                          </Typography>
                          <ToggleButtonGroup
                            size="small"
                            exclusive
                            value={discMode}
                            onChange={(_, v) => {
                              if (v) setDiscMode(v);
                            }}
                            sx={{ height: 24 }}
                          >
                            <ToggleButton value="totales" sx={{ px: 1, fontSize: "0.68rem", fontWeight: 700 }}>
                              Totales
                            </ToggleButton>
                            <ToggleButton value="prom" sx={{ px: 1, fontSize: "0.68rem", fontWeight: 700 }}>
                              / PJ
                            </ToggleButton>
                          </ToggleButtonGroup>
                        </Stack>
                        <Box sx={{ width: "100%", height: 160 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={progSeries}
                              syncId="jug-prog"
                              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                              <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={{ stroke: theme.palette.divider }}
                                tickLine={false}
                              />
                              <YAxis
                                allowDecimals={discMode === "prom"}
                                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <RechartsTooltip cursor={{ fill: cursorFill, radius: 6 }} content={<JugadorProgTooltip discMode={discMode} />} />
                              <Bar
                                dataKey={discMode === "totales" ? "amarilla" : "amPj"}
                                name="Amarillas"
                                fill="#F59E0B"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={24}
                              />
                              <Bar
                                dataKey={discMode === "totales" ? "azul" : "azPj"}
                                name="Azules"
                                fill="#3B82F6"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={24}
                              />
                              <Bar
                                dataKey={discMode === "totales" ? "falta" : "falPj"}
                                name="Faltas"
                                fill="#64748B"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={24}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </Box>
                      </Paper>

                      {/* 4. Top 8 Rivales */}
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap mb={0.75}>
                          <Typography variant="caption" fontWeight={800} color="text.secondary">
                            Top 8 Rivales — {rivalMeta.label}
                          </Typography>
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {Object.entries(RIVAL_METRIC_META).map(([k, meta]) => (
                              <Chip
                                key={k}
                                size="small"
                                label={meta.label}
                                variant={rivalMetric === k ? "filled" : "outlined"}
                                onClick={() => setRivalMetric(k)}
                                sx={{
                                  height: 22,
                                  fontWeight: 700,
                                  fontSize: "0.7rem",
                                  ...(rivalMetric === k
                                    ? { bgcolor: meta.color, color: "#fff", "&:hover": { bgcolor: meta.color } }
                                    : {}),
                                }}
                              />
                            ))}
                          </Stack>
                        </Stack>
                        {topRivales.length === 0 ? (
                          <Typography variant="caption" color="text.secondary" sx={{ py: 2, display: "block", textAlign: "center" }}>
                            Sin registros de {rivalMeta.label.toLowerCase()} contra rivales con los filtros actuales.
                          </Typography>
                        ) : (
                          <Box sx={{ width: "100%", height: Math.max(150, topRivales.length * 32) }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={topRivales}
                                layout="vertical"
                                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} horizontal={false} />
                                <XAxis
                                  type="number"
                                  allowDecimals={false}
                                  tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                                  axisLine={{ stroke: theme.palette.divider }}
                                  tickLine={false}
                                />
                                <YAxis
                                  type="category"
                                  dataKey="shortNombre"
                                  width={125}
                                  tick={{ fontSize: 11, fill: theme.palette.text.primary }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <RechartsTooltip
                                  cursor={{ fill: cursorFill, radius: 4 }}
                                  content={<TopRivalTooltip metric={rivalMetric} />}
                                />
                                <Bar
                                  dataKey={rivalMetric}
                                  fill={rivalMeta.color}
                                  radius={[0, 6, 6, 0]}
                                  maxBarSize={22}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </Box>
                        )}
                      </Paper>
                    </Stack>
                  );
                })()}
              </Box>
            ) : (
              <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
                {(() => {
                  const byYear = new Map();
                  for (const t of filtered) {
                    const y = String(t.torneoFecha || "Sin año");
                    if (!byYear.has(y)) byYear.set(y, []);
                    byYear.get(y).push(t);
                  }
                  const years = Array.from(byYear.entries()).sort((a, b) => b[0].localeCompare(a[0]));

                  if (years.length === 0) {
                    return (
                      <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                        <Typography color="text.secondary">Sin registros</Typography>
                      </Paper>
                    );
                  }

                  return (
                    <Stack spacing={2.5}>
                      {years.map(([year, items]) => (
                        <Box key={year}>
                          <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                            <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: "primary.main" }} />
                            <Typography variant="subtitle2" fontWeight={800}>
                              {year}
                            </Typography>
                            <Chip
                              label={items.length}
                              size="small"
                              sx={{ height: 20, fontWeight: 700, bgcolor: "action.hover" }}
                            />
                          </Stack>
                          <Grid container spacing={1.25}>
                            {items.map((t) => (
                              <Grid size={{ xs: 12, sm: 6 }} key={t.torneoId}>
                                <Paper
                                  variant="outlined"
                                  onClick={() =>
                                    setTorneoSearch((prev) =>
                                      prev.toLowerCase() === String(t.torneoNombre || "").toLowerCase()
                                        ? ""
                                        : t.torneoNombre || ""
                                    )
                                  }
                                  sx={{
                                    p: 1.5,
                                    height: "100%",
                                    borderRadius: 2.5,
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    gap: 1,
                                    cursor: "pointer",
                                    "&:hover": { borderColor: "primary.main", boxShadow: 2 },
                                  }}
                                >
                                  <Box>
                                    <Typography variant="subtitle2" fontWeight={800} noWrap>
                                      {t.torneoNombre}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                      {t.categoria}
                                    </Typography>
                                  </Box>
                                  <Box
                                    sx={{
                                      display: "grid",
                                      gridTemplateColumns: "repeat(6, 1fr)",
                                      gap: 0.5,
                                      textAlign: "center",
                                      p: 0.75,
                                      borderRadius: 1.75,
                                      bgcolor: "action.hover",
                                    }}
                                  >
                                    {[
                                      ["PJ", t.pj],
                                      ["GOL", t.gol],
                                      ["AM", t.amarilla],
                                      ["AZ", t.azul],
                                      ["FAL", t.falta],
                                      ["SUSP", t.suspendido],
                                    ].map(([lbl, val]) => (
                                      <Box key={lbl}>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.62rem", fontWeight: 700, display: "block" }}>
                                          {lbl}
                                        </Typography>
                                        <Typography
                                          variant="body2"
                                          fontWeight={800}
                                          color={
                                            lbl === "GOL" && Number(val) > 0
                                              ? "success.main"
                                              : lbl === "AM" && Number(val) > 0
                                                ? "warning.main"
                                                : lbl === "AZ" && Number(val) > 0
                                                  ? "primary.main"
                                                  : lbl === "SUSP" && Number(val) > 0
                                                    ? "error.main"
                                                    : "text.primary"
                                          }
                                        >
                                          {val}
                                        </Typography>
                                      </Box>
                                    ))}
                                  </Box>
                                </Paper>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      ))}
                    </Stack>
                  );
                })()}
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>

      <Dialog open={Boolean(kpiModal)} onClose={() => setKpiModal(null)} maxWidth="md" fullWidth>
        {(() => {
          let kpiRivales = [];
          if (kpiModal?.key === "titulos") {
            const finalMap = new Map();
            for (const t of filtered) {
              if (Number(t.esCampeon) !== 1 || !t.finalPartidoId) continue;
              const isLocalTalleres = t.finalLocalId === 1 || t.finalLocalId === 2;
              const rId = isLocalTalleres ? t.finalVisitanteId : t.finalLocalId;
              const rEscudo = isLocalTalleres ? t.finalVisitanteEscudo : t.finalLocalEscudo;
              if (!rId) continue;
              if (!finalMap.has(rId)) finalMap.set(rId, { key: rId, escudo: rEscudo, count: 0 });
              finalMap.get(rId).count += 1;
            }
            kpiRivales = Array.from(finalMap.values()).sort((a, b) => b.count - a.count);
          } else if (kpiModal) {
            kpiRivales = rivales
              .filter((r) => Number(r[kpiModal.key] || 0) > 0)
              .map((r) => ({ key: r.key, nombre: r.nombre, escudo: r.escudo, count: Number(r[kpiModal.key] || 0) }))
              .sort((a, b) => b.count - a.count);
          }
          const pageSize = 5;
          const totalPages = Math.max(1, Math.ceil(kpiRivales.length / pageSize));
          const safePage = Math.min(rivalPage, totalPages - 1);
          const visibleRivales = kpiRivales.slice(safePage * pageSize, safePage * pageSize + pageSize);

          const selectedRivalObj = rivalFiltro ? kpiRivales.find((r) => r.key === rivalFiltro) : null;
          const headerTotal = selectedRivalObj ? selectedRivalObj.count : kpiModal?.val;

          return (
            <>
              <Box
                sx={{
                  px: 3,
                  py: 2,
                  background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography variant="subtitle1" fontWeight={800}>
                    {kpiModal?.lbl}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Total acumulado: {headerTotal} · Rivales ({kpiRivales.length})
                  </Typography>
                </Box>
                <Box sx={{ opacity: 0.9, display: "flex", transform: "scale(1.4)" }}>
                  {kpiModal?.icon}
                </Box>
              </Box>
              <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 1.5, overflow: "hidden" }}>
                {kpiRivales.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 1, borderRadius: 2.5, flexShrink: 0 }}>
                    {isMobile ? (
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ overflowX: "auto", pb: 0.5, WebkitOverflowScrolling: "touch" }}
                      >
                        {kpiRivales.map((r) => {
                          const isSel = rivalFiltro === r.key;
                          return (
                            <Stack
                              key={r.key}
                              direction="row"
                              spacing={0.5}
                              alignItems="center"
                              justifyContent="center"
                              onClick={() => setRivalFiltro((prev) => (prev === r.key ? null : r.key))}
                              sx={{
                                px: 1,
                                py: 0.5,
                                borderRadius: 2,
                                border: "1px solid",
                                borderColor: isSel ? "primary.main" : "divider",
                                bgcolor: isSel ? "rgba(30, 86, 153, 0.16)" : "action.hover",
                                cursor: "pointer",
                                flexShrink: 0,
                              }}
                            >
                              <Avatar
                                variant="square"
                                src={r.escudo ? apiUrl(`escudos/${r.escudo}`) : undefined}
                                alt={r.nombre || ""}
                                sx={{ width: 32, height: 32, bgcolor: "transparent" }}
                                imgProps={{ style: { objectFit: "contain" } }}
                              >
                                {r.nombre?.[0]}
                              </Avatar>
                              <Typography variant="caption" fontWeight={800}>
                                ({r.count})
                              </Typography>
                            </Stack>
                          );
                        })}
                      </Stack>
                    ) : (
                      <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="space-between">
                        <IconButton
                          size="small"
                          disabled={safePage === 0}
                          onClick={() => setRivalPage((p) => Math.max(0, p - 1))}
                        >
                          <ChevronLeft size={18} />
                        </IconButton>
                        <Box
                          sx={{
                            flex: 1,
                            display: "grid",
                            gridTemplateColumns: "repeat(5, 1fr)",
                            gap: 1,
                          }}
                        >
                          {visibleRivales.map((r) => {
                            const isSel = rivalFiltro === r.key;
                            return (
                              <Stack
                                key={r.key}
                                direction="row"
                                spacing={{ sm: 0.75, md: 1 }}
                                alignItems="center"
                                justifyContent="center"
                                onClick={() => setRivalFiltro((prev) => (prev === r.key ? null : r.key))}
                                sx={{
                                  px: { sm: 1, md: 1.25 },
                                  py: { sm: 0.75, md: 1 },
                                  borderRadius: 2.5,
                                  border: "1px solid",
                                  borderColor: isSel ? "primary.main" : "divider",
                                  bgcolor: isSel ? "rgba(30, 86, 153, 0.16)" : "action.hover",
                                  cursor: "pointer",
                                  transition: "border-color 0.15s, transform 0.15s",
                                  "&:hover": { borderColor: "primary.main", transform: "translateY(-1px)" },
                                }}
                              >
                                <Avatar
                                  variant="square"
                                  src={r.escudo ? apiUrl(`escudos/${r.escudo}`) : undefined}
                                  alt={r.nombre || ""}
                                  sx={{
                                    width: { sm: 52, md: 64, lg: 72 },
                                    height: { sm: 52, md: 64, lg: 72 },
                                    bgcolor: "transparent",
                                  }}
                                  imgProps={{ style: { objectFit: "contain" } }}
                                >
                                  {r.nombre?.[0]}
                                </Avatar>
                                <Typography
                                  variant="body2"
                                  fontWeight={800}
                                  sx={{ fontSize: { sm: "0.85rem", md: "1rem" } }}
                                >
                                  ({r.count})
                                </Typography>
                              </Stack>
                            );
                          })}
                        </Box>
                        <IconButton
                          size="small"
                          disabled={safePage >= totalPages - 1}
                          onClick={() => setRivalPage((p) => Math.min(totalPages - 1, p + 1))}
                        >
                          <ChevronRight size={18} />
                        </IconButton>
                      </Stack>
                    )}
                  </Paper>
                )}
                <Box sx={{ overflowY: "auto", overflowX: "hidden", pr: 0.5, height: { xs: "50vh", sm: 340 } }}>
                  {kpiModal && (() => {
                    const rivalCountByTorneo = new Map();
                    if (rivalFiltro) {
                      for (const pr of data?.porRival || []) {
                        if ((pr.rivalId || pr.rivalNombre) === rivalFiltro) {
                          rivalCountByTorneo.set(
                            pr.torneoId,
                            (rivalCountByTorneo.get(pr.torneoId) || 0) + Number(pr[kpiModal.key] || 0)
                          );
                        }
                      }
                    }
                    const rows =
                      kpiModal.key === "titulos"
                        ? filtered.filter((t) => Number(t.esCampeon) === 1 && (!rivalFiltro || (t.finalLocalId === rivalFiltro || t.finalVisitanteId === rivalFiltro)))
                        : filtered
                          .filter((t) => {
                            if (rivalFiltro) return (rivalCountByTorneo.get(t.torneoId) || 0) > 0;
                            return Number(t[kpiModal.key] || 0) > 0;
                          })
                          .map((t) => ({
                            ...t,
                            displayVal: rivalFiltro ? rivalCountByTorneo.get(t.torneoId) || 0 : t[kpiModal.key],
                          }))
                          .sort((a, b) => {
                            const yDiff = String(b.torneoFecha || "").localeCompare(String(a.torneoFecha || ""));
                            if (yDiff !== 0) return yDiff;
                            return Number(b.torneoId || 0) - Number(a.torneoId || 0);
                          });

                    if (rows.length === 0) {
                      return (
                        <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                          Sin registros para {kpiModal.lbl.toLowerCase()} con los filtros actuales.
                        </Typography>
                      );
                    }

                    return (
                      <Stack spacing={1}>
                        {rows.map((t) => {
                          const isExpanded = expandedTorneoId === t.torneoId;
                          const torneoMatches = (data?.partidos || []).filter((m) => {
                            if (m.torneoId !== t.torneoId) return false;
                            if (rivalFiltro && m.equipoLocalId !== rivalFiltro && m.equipoVisitanteId !== rivalFiltro) return false;
                            if (kpiModal.key !== "titulos" && kpiModal.key !== "pj") {
                              if (kpiModal.key === "suspendido") return m.suspendido > 0 && m.suspendido < 3;
                              return Number(m[kpiModal.key] || 0) > 0;
                            }
                            return true;
                          });
                          const canGoToFinal = isAdmin && kpiModal.key === "titulos" && Boolean(t.finalPartidoId);
                          return (
                            <Box key={t.torneoId}>
                              <Paper
                                variant="outlined"
                                component={canGoToFinal ? RouterLink : "div"}
                                to={canGoToFinal ? `/partidos/${t.finalPartidoId}` : undefined}
                                onClick={() => {
                                  if (canGoToFinal) {
                                    setKpiModal(null);
                                    setRivalFiltro(null);
                                    setExpandedTorneoId(null);
                                    onClose();
                                  } else {
                                    setExpandedTorneoId((prev) => (prev === t.torneoId ? null : t.torneoId));
                                  }
                                }}
                                sx={{
                                  p: 1.25,
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  borderRadius: 2,
                                  textDecoration: "none",
                                  color: "inherit",
                                  cursor: "pointer",
                                  borderColor: isExpanded ? "primary.main" : "divider",
                                  "&:hover": { borderColor: "primary.main", boxShadow: 2 },
                                }}
                              >
                                <Box minWidth={0} pr={1}>
                                  <Stack direction="row" spacing={0.75} alignItems="center">
                                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                                      {t.torneoNombre} ({t.torneoFecha})
                                    </Typography>
                                    {Number(t.esCampeon) === 1 && (
                                      <Trophy size={15} color="#F59E0B" style={{ flexShrink: 0 }} />
                                    )}
                                  </Stack>
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    {t.categoria}
                                    {torneoMatches.length > 0 && (() => {
                                      let tg = 0, te = 0, tp = 0;
                                      for (const m of torneoMatches) {
                                        const tl = m.equipoLocalId === 1 || m.equipoLocalId === 2;
                                        const gf = tl ? m.golesLocal : m.golesVisitante;
                                        const gc = tl ? m.golesVisitante : m.golesLocal;
                                        if (gf > gc) tg++;
                                        else if (gf === gc) te++;
                                        else tp++;
                                      }
                                      return ` · ${tg}G · ${te}E · ${tp}P`;
                                    })()}
                                  </Typography>
                                </Box>
                                {kpiModal.key === "titulos" ? (
                                  t.finalPartidoId ? (
                                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
                                      <Avatar
                                        variant="square"
                                        src={
                                          t.finalLocalId === 1
                                            ? "/escudo.png"
                                            : t.finalLocalEscudo
                                              ? apiUrl(`escudos/${t.finalLocalEscudo}`)
                                              : undefined
                                        }
                                        sx={{ width: 28, height: 28, bgcolor: "transparent" }}
                                        imgProps={{ style: { objectFit: "contain" } }}
                                      />
                                      <Box textAlign="center">
                                        <Typography variant="subtitle2" fontWeight={900} lineHeight={1.1}>
                                          {t.finalGolesLocal} - {t.finalGolesVisitante}
                                        </Typography>
                                        {(Number(t.finalPenalesLocal) > 0 || Number(t.finalPenalesVisitante) > 0) && (
                                          <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            fontWeight={700}
                                            sx={{ fontSize: "0.65rem", display: "block", lineHeight: 1.2 }}
                                          >
                                            ({t.finalPenalesLocal} - {t.finalPenalesVisitante} )
                                          </Typography>
                                        )}
                                      </Box>
                                      <Avatar
                                        variant="square"
                                        src={
                                          t.finalVisitanteId === 1
                                            ? "/escudo.png"
                                            : t.finalVisitanteEscudo
                                              ? apiUrl(`escudos/${t.finalVisitanteEscudo}`)
                                              : undefined
                                        }
                                        sx={{ width: 28, height: 28, bgcolor: "transparent" }}
                                        imgProps={{ style: { objectFit: "contain" } }}
                                      />
                                    </Stack>
                                  ) : null
                                ) : (
                                  <Chip
                                    size="small"
                                    color="primary"
                                    label={`${t.displayVal ?? t[kpiModal.key]} ${kpiModal.lbl}`}
                                    sx={{ fontWeight: 800 }}
                                  />
                                )}
                              </Paper>
                              {isExpanded && torneoMatches.length > 0 && (
                                <Stack spacing={0.75} sx={{ mt: 0.75, pl: { xs: 0.5, sm: 1.5 } }}>
                                  {torneoMatches.map((m) => {
                                    const talleresLocal = m.equipoLocalId === 1 || m.equipoLocalId === 2;
                                    const gf = talleresLocal ? m.golesLocal : m.golesVisitante;
                                    const gc = talleresLocal ? m.golesVisitante : m.golesLocal;
                                    const pf = talleresLocal ? Number(m.penalesLocal || 0) : Number(m.penalesVisitante || 0);
                                    const pc = talleresLocal ? Number(m.penalesVisitante || 0) : Number(m.penalesLocal || 0);
                                    const hasPen = Number(m.penalesLocal || 0) > 0 || Number(m.penalesVisitante || 0) > 0;
                                    const matchBg =
                                      gf > gc || (gf === gc && hasPen && pf > pc)
                                        ? "rgba(46, 125, 50, 0.22)"
                                        : gf === gc && (!hasPen || pf === pc)
                                          ? "rgba(148, 163, 184, 0.22)"
                                          : "rgba(211, 47, 47, 0.22)";
                                    const statChip =
                                      kpiModal.key !== "titulos" && kpiModal.key !== "pj" ? (
                                        <Chip
                                          size="small"
                                          variant="outlined"
                                          color="primary"
                                          label={`${kpiModal.key === "suspendido" ? 1 : m[kpiModal.key]}`}
                                          sx={{ height: 22, fontWeight: 800, minWidth: 32 }}
                                        />
                                      ) : null;
                                    return (
                                      <Paper
                                        key={m.id}
                                        variant="outlined"
                                        component={isAdmin ? RouterLink : "div"}
                                        to={isAdmin ? `/partidos/${m.id}` : undefined}
                                        onClick={
                                          isAdmin
                                            ? () => {
                                              setKpiModal(null);
                                              onClose();
                                            }
                                            : undefined
                                        }
                                        sx={{
                                          p: 1,
                                          borderRadius: 2,
                                          display: "flex",
                                          flexDirection: { xs: "column", sm: "row" },
                                          alignItems: { xs: "stretch", sm: "center" },
                                          justifyContent: "space-between",
                                          gap: { xs: 0.75, sm: 1 },
                                          textDecoration: "none",
                                          color: "inherit",
                                          bgcolor: matchBg,
                                          ...(isAdmin ? { "&:hover": { borderColor: "primary.main" } } : {}),
                                        }}
                                      >
                                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ minWidth: { sm: 115 } }}>
                                          <Typography variant="caption" color="text.secondary">
                                            {formatFechaLabel(m.fechaNro, m.cantFecha, m.fase, true)} · {String(m.fecha || "").slice(0, 10)}
                                          </Typography>
                                          <Box sx={{ display: { xs: "inline-flex", sm: "none" } }}>{statChip}</Box>
                                        </Stack>
                                        <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center" flex={1} minWidth={0}>
                                          <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end" flex={1} minWidth={0}>
                                            <Typography variant="caption" fontWeight={m.equipoLocalId === 1 || m.equipoLocalId === 2 ? 800 : 600} noWrap>
                                              {m.equipoLocalNombre}
                                            </Typography>
                                            <Avatar
                                              variant="square"
                                              src={m.equipoLocalId === 1 ? "/escudo.png" : m.localEscudo ? apiUrl(`escudos/${m.localEscudo}`) : undefined}
                                              sx={{ width: 22, height: 22, bgcolor: "transparent", flexShrink: 0 }}
                                              imgProps={{ style: { objectFit: "contain" } }}
                                            />
                                          </Stack>
                                          <Box textAlign="center" sx={{ px: 0.25, flexShrink: 0 }}>
                                            <Typography variant="subtitle2" fontWeight={900} lineHeight={1.1}>
                                              {m.golesLocal} - {m.golesVisitante}
                                            </Typography>
                                            {hasPen && (
                                              <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                fontWeight={700}
                                                sx={{ fontSize: "0.62rem", display: "block", lineHeight: 1.1 }}
                                              >
                                                ({m.penalesLocal} - {m.penalesVisitante} )
                                              </Typography>
                                            )}
                                          </Box>
                                          <Stack direction="row" spacing={0.5} alignItems="center" flex={1} minWidth={0}>
                                            <Avatar
                                              variant="square"
                                              src={m.equipoVisitanteId === 1 ? "/escudo.png" : m.visitanteEscudo ? apiUrl(`escudos/${m.visitanteEscudo}`) : undefined}
                                              sx={{ width: 22, height: 22, bgcolor: "transparent", flexShrink: 0 }}
                                              imgProps={{ style: { objectFit: "contain" } }}
                                            />
                                            <Typography variant="caption" fontWeight={m.equipoVisitanteId === 1 || m.equipoVisitanteId === 2 ? 800 : 600} noWrap>
                                              {m.equipoVisitanteNombre}
                                            </Typography>
                                          </Stack>
                                        </Stack>
                                        <Box sx={{ display: { xs: "none", sm: "inline-flex" } }}>{statChip}</Box>
                                      </Paper>
                                    );
                                  })}
                                </Stack>
                              )}
                            </Box>
                          );
                        })}
                      </Stack>
                    );
                  })()}
                </Box>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setKpiModal(null)}>Cerrar</Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>
    </Dialog>
  );
};
