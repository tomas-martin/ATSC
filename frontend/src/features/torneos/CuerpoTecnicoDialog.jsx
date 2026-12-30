import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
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
  LinearProgress,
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
  useTheme,
} from "@mui/material";
import {
  Award,
  CalendarCheck,
  ExternalLink,
  Goal,
  LayoutGrid,
  LineChart as LineChartIcon,
  ListOrdered,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link as RouterLink } from "react-router-dom";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatFechaLabel } from "../../utils/playoffLabels";

const getEfectividadColor = (pct) => {
  if (pct >= 65) return "success";
  if (pct >= 45) return "warning";
  return "error";
};

const PLAYOFF_RANK_LABELS = {
  0: "FR",
  1: "16°",
  2: "8°",
  3: "4°",
  4: "SF",
  5: "Final",
  6: "🏆",
};

const getPlayoffColor = (rank) => {
  if (rank === 6) return "#F59E0B"; // Campeón - dorado
  if (rank === 5) return "#94A3B8"; // Final - plata
  if (rank === 4) return "#1E5699"; // Semis / 3° - azul Talleres
  if (rank === 3) return "#0EA5E9"; // Cuartos - celeste
  if (rank === 2) return "#06B6D4"; // Octavos - cyan
  if (rank === 1) return "#14B8A6"; // 16vos - verde agua
  return "#64748B"; // Fase Reg. / Liga - gris
};

const PLAYOFF_LEGEND = [
  ["Campeón", "#F59E0B"],
  ["Final", "#94A3B8"],
  ["Semis / 3°", "#1E5699"],
  ["Cuartos", "#0EA5E9"],
  ["Octavos", "#06B6D4"],
  ["16vos", "#14B8A6"],
  ["FR / Liga", "#64748B"],
];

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

const CATEGORY_PALETTE = [
  "#1E5699", // azul Talleres
  "#D92736", // rojo Talleres
  "#10B981", // verde
  "#F59E0B", // ámbar
  "#8B5CF6", // violeta
  "#06B6D4", // cyan
  "#EC4899", // rosa
  "#84CC16", // lima
];

const getCatKey = (cat) => String(cat || "Sin_cat").replace(/[^a-zA-Z0-9]/g, "_");

const ProgresionTooltip = ({ active, payload, label, catMeta }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  const entries = catMeta.filter((c) => row[`raw_${c.key}`]);
  if (entries.length === 0) return null;

  return (
    <Paper
      elevation={6}
      sx={{
        p: 1.25,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        minWidth: 210,
      }}
    >
      <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
        {label}
      </Typography>
      <Stack spacing={0.75}>
        {entries.map((c) => {
          const d = row[`raw_${c.key}`];
          const borderColor = catMeta.length === 1 ? getPlayoffColor(d.etapaPlayoffRank) : c.color;
          return (
            <Box
              key={c.key}
              sx={{
                pl: 1,
                borderLeft: `3px solid ${borderColor}`,
              }}
            >
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Typography variant="caption" fontWeight={800} sx={{ lineHeight: 1.2 }}>
                  {c.name} — {d.torneoNombre}
                </Typography>
                {Number(d.esCampeon) === 1 && <Trophy size={12} color="#F59E0B" />}
              </Stack>
              <Typography variant="caption" color="text.secondary" display="block">
                Instancia: <strong>{d.etapaPlayoffLabel}</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                Tabla: <strong>{d.posicionRegular ? `${d.posicionRegular}° / ${d.totalEquipos}` : "Sin dato"}</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
                {d.pg}G · {d.pe}E · {d.pp}P · {d.efectividad}%
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Paper>
  );
};

export const CuerpoTecnicoDialog = ({ open, personaId, onClose }) => {
  const { isAdmin } = useAuth();
  const theme = useTheme();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [anioFiltro, setAnioFiltro] = useState("");
  const [catFiltro, setCatFiltro] = useState([]);
  const [torneoSearch, setTorneoSearch] = useState("");
  const [selectedTorneoIds, setSelectedTorneoIds] = useState([]);
  const [soloTitulos, setSoloTitulos] = useState(false);
  const [torneoPartidosModal, setTorneoPartidosModal] = useState(null);
  const [viewMode, setViewMode] = useState("lista");

  useEffect(() => {
    if (!open || !personaId) return;
    setError("");
    setData(null);
    setAnioFiltro("");
    setCatFiltro([]);
    setTorneoSearch("");
    setSelectedTorneoIds([]);
    setSoloTitulos(false);
    setTorneoPartidosModal(null);
    setViewMode("lista");
    setFiltersOpen(false);
    apiClient
      .get(`/torneos/cuerpo-tecnico/${personaId}/detalle`)
      .then(({ data: res }) => setData(res))
      .catch((err) => setError(err.response?.data?.error || "Error cargando detalle del director técnico"));
  }, [open, personaId]);

  const list = useMemo(() => data?.porTorneo || [], [data]);

  const categorias = useMemo(
    () =>
      Array.from(new Set(list.map((t) => String(t.categoria || "")).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, "es")
      ),
    [list]
  );

  const filtered = useMemo(() => {
    const q = torneoSearch.trim().toLowerCase();
    const qAnio = anioFiltro.trim();
    return list.filter((t) => {
      if (soloTitulos && Number(t.esCampeon) !== 1) return false;
      if (qAnio && !String(t.torneoFecha || "").includes(qAnio)) return false;
      if (catFiltro.length > 0 && !catFiltro.includes(String(t.categoria))) return false;
      if (q && !String(t.torneoNombre || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [list, anioFiltro, catFiltro, torneoSearch, soloTitulos]);

  const toggleTorneoSelection = (torneoId) => {
    setSelectedTorneoIds((prev) =>
      prev.includes(torneoId) ? prev.filter((id) => id !== torneoId) : [...prev, torneoId]
    );
  };

  const kpiSource = useMemo(() => {
    if (selectedTorneoIds.length === 0) return filtered;
    return filtered.filter((t) => selectedTorneoIds.includes(t.torneoId));
  }, [filtered, selectedTorneoIds]);

  const kpis = useMemo(() => {
    let titulos = 0;
    let pj = 0;
    let pg = 0;
    let pe = 0;
    let pp = 0;
    let gf = 0;
    let gc = 0;
    let weightedEffSum = 0;
    for (const t of kpiSource) {
      if (Number(t.esCampeon) === 1) titulos += 1;
      const tPj = Number(t.pj || 0);
      pj += tPj;
      pg += Number(t.pg || 0);
      pe += Number(t.pe || 0);
      pp += Number(t.pp || 0);
      gf += Number(t.gf || 0);
      gc += Number(t.gc || 0);
      weightedEffSum += Number(t.efectividad || 0) * tPj;
    }
    const efectividad = pj > 0 ? Number((weightedEffSum / pj).toFixed(1)) : 0;
    const gfPj = pj > 0 ? Number((gf / pj).toFixed(2)) : 0;
    const gcPj = pj > 0 ? Number((gc / pj).toFixed(2)) : 0;
    return {
      torneos: kpiSource.length,
      titulos,
      pj,
      pg,
      pe,
      pp,
      gf,
      gc,
      dif: gf - gc,
      efectividad,
      gfPj,
      gcPj,
    };
  }, [kpiSource]);

  const byYear = useMemo(() => {
    const map = new Map();
    for (const t of filtered) {
      const y = String(t.torneoFecha || "Sin año");
      if (!map.has(y)) map.set(y, []);
      map.get(y).push(t);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const progresionData = useMemo(() => {
    const stageOrder = (nombre) => {
      const n = String(nombre || "").toUpperCase();
      if (n.includes("APERTURA")) return 1;
      if (n.includes("CLAUSURA")) return 2;
      if (n.includes("ANUAL")) return 3;
      return 2;
    };

    const sortChrono = (a, b) =>
      String(a.torneoFecha || "").localeCompare(String(b.torneoFecha || "")) ||
      stageOrder(a.torneoNombre) - stageOrder(b.torneoNombre) ||
      Number(a.torneoId) - Number(b.torneoId);

    const localesRaw = [...kpiSource]
      .filter((t) => {
        const isCopa = Number(t.copa || 0) === 1;
        const isNacional = Number(t.tipo || 0) === 1;
        const isAnual = /anual/i.test(String(t.torneoNombre || ""));
        const isFinalDirecta = Number(t.cantFecha || 0) === 0 && Number(t.fase || 0) === 2;
        return !isCopa && !isNacional && !isAnual && !isFinalDirecta;
      })
      .sort(sortChrono);

    const playoffLocalesRaw = [...kpiSource]
      .filter((t) => {
        const isCopa = Number(t.copa || 0) === 1;
        const isNacional = Number(t.tipo || 0) === 1;
        const isHonor = /honor/i.test(String(t.torneoNombre || ""));
        return !isCopa && !isNacional && !isHonor;
      })
      .sort(sortChrono);

    const copasRaw = [...kpiSource]
      .filter((t) => {
        const isCopa = Number(t.copa || 0) === 1;
        const isNacional = Number(t.tipo || 0) === 1;
        const isHonor = /honor/i.test(String(t.torneoNombre || ""));
        return isCopa || isNacional || isHonor;
      })
      .sort(sortChrono);

    const allCats = Array.from(
      new Set([...localesRaw, ...playoffLocalesRaw, ...copasRaw].map((t) => String(t.categoria || "Sin categoría")))
    ).sort((a, b) => a.localeCompare(b, "es"));

    const catMeta = allCats.map((name, idx) => ({
      name,
      key: getCatKey(name),
      color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
    }));

    const buildSeries = (items) => {
      const periodMap = new Map();
      for (const t of items) {
        const basePeriod = shortTorneoLabel(t.torneoNombre, t.torneoFecha);
        const key = getCatKey(String(t.categoria || "Sin categoría"));
        let period = basePeriod;
        let suffix = 2;
        while (periodMap.has(period) && periodMap.get(period)[`raw_${key}`]) {
          period = `${basePeriod} (${suffix})`;
          suffix += 1;
        }
        if (!periodMap.has(period)) {
          periodMap.set(period, { period });
        }
        const row = periodMap.get(period);
        const formatted = {
          ...t,
          etapaPlayoffRank: Number(t.etapaPlayoffRank ?? (Number(t.esCampeon) === 1 ? 6 : 0)),
          etapaPlayoffLabel: t.etapaPlayoffLabel || (Number(t.esCampeon) === 1 ? "Campeón" : "Fase Reg."),
          posicionRegular: t.posicionRegular ? Number(t.posicionRegular) : null,
          totalEquipos: t.totalEquipos ? Number(t.totalEquipos) : null,
        };
        row[`pos_${key}`] = formatted.posicionRegular;
        row[`po_${key}`] = formatted.etapaPlayoffRank;
        row[`raw_${key}`] = formatted;
      }
      return Array.from(periodMap.values());
    };

    const localesSeries = buildSeries(localesRaw);
    const playoffLocalesSeries = buildSeries(playoffLocalesRaw);
    const copasSeries = buildSeries(copasRaw);

    const localesCats = catMeta.filter((c) => localesSeries.some((r) => r[`raw_${c.key}`]));
    const playoffLocalesCats = catMeta.filter((c) => playoffLocalesSeries.some((r) => r[`raw_${c.key}`]));
    const copasCats = catMeta.filter((c) => copasSeries.some((r) => r[`raw_${c.key}`]));

    const posValues = localesRaw
      .filter((t) => t.posicionRegular && Number(t.posicionRegular) > 0)
      .map((t) => ({ pos: Number(t.posicionRegular), tot: Number(t.totalEquipos || t.posicionRegular) }));
    const worstPos = posValues.length > 0 ? Math.max(...posValues.map((v) => v.pos)) : 5;
    const maxPos = Math.max(worstPos + 1, 2);
    const avgPos =
      posValues.length > 0
        ? Number((posValues.reduce((acc, v) => acc + v.pos, 0) / posValues.length).toFixed(1))
        : null;

    return {
      catMeta,
      localesCats,
      playoffLocalesCats,
      copasCats,
      localesSeries,
      playoffLocalesSeries,
      copasSeries,
      maxPos,
      avgPos,
    };
  }, [kpiSource]);

  const persona = data?.persona;
  const fullName = persona ? `${persona.apellido}, ${persona.nombre}` : "Director Técnico";
  const initials = persona
    ? `${(persona.apellido || "")[0] || ""}${(persona.nombre || "")[0] || ""}`.toUpperCase()
    : "DT";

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
      {/* Header Azulgrana */}
      <Box
        sx={{
          flexShrink: 0,
          px: { xs: 2, sm: 3 },
          py: { xs: 1.75, sm: 2.25 },
          background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Avatar
          src={persona?.tieneFoto ? apiUrl(`personas/${personaId}/foto`) : undefined}
          alt={fullName}
          sx={{
            width: { xs: 52, sm: 64 },
            height: { xs: 52, sm: 64 },
            border: "2.5px solid rgba(255,255,255,0.85)",
            bgcolor: "rgba(255,255,255,0.2)",
            fontWeight: 800,
            fontSize: { xs: "1.1rem", sm: "1.35rem" },
            boxShadow: 2,
          }}
        >
          {initials}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Typography
            variant="h6"
            fontWeight={800}
            noWrap
            sx={{ fontSize: { xs: "1.05rem", sm: "1.35rem" }, lineHeight: 1.2 }}
          >
            {fullName}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.25 }}>
            {selectedTorneoIds.length > 0
              ? `${kpis.torneos} de ${filtered.length} ${filtered.length === 1 ? "torneo seleccionado" : "torneos seleccionados"}`
              : `${kpis.torneos} ${kpis.torneos === 1 ? "torneo dirigido" : "torneos dirigidos"}`}
            {kpis.titulos > 0 ? ` · ${kpis.titulos} ${kpis.titulos === 1 ? "título" : "títulos"}` : ""}
          </Typography>
        </Box>
        <Tooltip title="Cerrar">
          <IconButton onClick={onClose} sx={{ color: "#fff" }}>
            <X size={20} />
          </IconButton>
        </Tooltip>
      </Box>

      <DialogContent
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          p: { xs: 1.5, sm: 2.5 },
          gap: 1.5,
        }}
      >
        {error && (
          <Alert severity="error" sx={{ flexShrink: 0 }}>
            {error}
          </Alert>
        )}

        {/* KPI Strip */}
        <Box
          sx={{
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: { xs: "repeat(4, 1fr)", sm: "repeat(7, 1fr)" },
            gap: { xs: 0.75, sm: 1.25 },
          }}
        >
          {[
            { label: "Títulos", val: kpis.titulos, icon: <Trophy size={14} />, color: "warning.main", sub: "" },
            { label: "Torneos", val: kpis.torneos, icon: <Award size={14} />, color: "primary.main", sub: "" },
            {
              label: "Efectividad",
              val: `${kpis.efectividad}%`,
              icon: <TrendingUp size={14} />,
              color: `${getEfectividadColor(kpis.efectividad)}.main`,
              sub: kpis.pj > 0 ? `${Math.round((kpis.pg / kpis.pj) * 100)}% vic.` : "",
            },
            { label: "PJ", val: kpis.pj, icon: <CalendarCheck size={14} />, color: "primary.main", sub: "" },
            {
              label: "PG",
              val: kpis.pg,
              icon: <Award size={14} />,
              color: "success.main",
              sub: kpis.pj > 0 ? `${kpis.pe}E · ${kpis.pp}P` : "",
            },
            {
              label: "GF/PJ",
              val: kpis.gfPj,
              icon: <Goal size={14} />,
              color: "info.main",
              sub: kpis.pj > 0 ? `${kpis.gf} GF` : "",
            },
            {
              label: "GC/PJ",
              val: kpis.gcPj,
              icon: <ShieldAlert size={14} />,
              color: "error.main",
              sub: kpis.pj > 0 ? `${kpis.gc} GC` : "",
            },
          ].map((k) => {
            const isTitulos = k.label === "Títulos";
            const isActiveTitulos = isTitulos && soloTitulos;
            const card = (
              <Paper
                key={k.label}
                variant="outlined"
                onClick={isTitulos ? () => setSoloTitulos((v) => !v) : undefined}
                sx={{
                  p: { xs: 0.75, sm: 1.25 },
                  minHeight: { xs: 76, sm: 96 },
                  borderRadius: 2.5,
                  borderWidth: isActiveTitulos ? 2 : 1,
                  borderColor: isActiveTitulos ? "warning.main" : "divider",
                  bgcolor: isActiveTitulos ? "rgba(245, 158, 11, 0.14)" : "action.hover",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  cursor: isTitulos ? "pointer" : "default",
                  transition: "border-color 0.15s, transform 0.15s, background-color 0.15s",
                  "&:hover": isTitulos
                    ? { borderColor: "warning.main", transform: "translateY(-2px)" }
                    : { borderColor: "primary.main", transform: "translateY(-2px)" },
                }}
              >
                <Stack direction="row" spacing={0.35} alignItems="center" justifyContent="center" sx={{ color: k.color }}>
                  {k.icon}
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                    sx={{ fontSize: { xs: "0.62rem", sm: "0.75rem" } }}
                    noWrap
                  >
                    {k.label}
                  </Typography>
                </Stack>
                <Typography
                  variant="h5"
                  fontWeight={900}
                  sx={{ color: k.color, my: { xs: 0.25, sm: 0.5 }, fontSize: { xs: "1.1rem", sm: "1.5rem" }, lineHeight: 1.1 }}
                >
                  {k.val}
                </Typography>
                <Box sx={{ minHeight: { xs: 14, sm: 16 } }}>
                  {k.sub && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: { xs: "0.58rem", sm: "0.68rem" }, fontWeight: 600 }}
                    >
                      {k.sub}
                    </Typography>
                  )}
                </Box>
              </Paper>
            );

            if (isTitulos) {
              return (
                <Tooltip
                  key={k.label}
                  title={
                    soloTitulos
                      ? "Mostrando solo torneos con título (clic para ver todos)"
                      : "Clic para filtrar torneos campeones"
                  }
                >
                  {card}
                </Tooltip>
              );
            }
            return card;
          })}
        </Box>

        {/* Collapsible Filters */}
        <Box sx={{ flexShrink: 0 }}>
          <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant={filtersOpen ? "contained" : "outlined"}
                startIcon={<SlidersHorizontal size={15} />}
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
              {soloTitulos && (
                <Chip
                  size="small"
                  color="warning"
                  icon={<Trophy size={13} />}
                  label="Solo títulos"
                  onDelete={() => setSoloTitulos(false)}
                  sx={{ fontWeight: 700 }}
                />
              )}
              {selectedTorneoIds.length > 0 && (
                <Chip
                  size="small"
                  color="primary"
                  label={`${selectedTorneoIds.length} ${selectedTorneoIds.length === 1 ? "torneo sel." : "torneos sel."}`}
                  onDelete={() => setSelectedTorneoIds([])}
                  sx={{ fontWeight: 700 }}
                />
              )}
            </Stack>
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                sx={{
                  px: 1.5,
                  py: 0.4,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "action.hover",
                }}
              >
                <Typography variant="body2" color="text.secondary" fontWeight={700}>
                  Balance:
                </Typography>
                <Typography variant="body2" fontWeight={800} color="success.main">
                  {kpis.pg}G
                </Typography>
                <Typography variant="body2" color="text.disabled">·</Typography>
                <Typography variant="body2" fontWeight={800} color="text.primary">
                  {kpis.pe}E
                </Typography>
                <Typography variant="body2" color="text.disabled">·</Typography>
                <Typography variant="body2" fontWeight={800} color="error.main">
                  {kpis.pp}P
                </Typography>
                <Typography variant="body2" color="text.disabled">·</Typography>
                <Typography
                  variant="body2"
                  fontWeight={800}
                  color={kpis.dif > 0 ? "success.main" : kpis.dif < 0 ? "error.main" : "text.primary"}
                >
                  Dif {kpis.dif > 0 ? `+${kpis.dif}` : kpis.dif}
                </Typography>
              </Stack>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={viewMode}
                onChange={(_, v) => {
                  if (v) setViewMode(v);
                }}
                sx={{ height: 28 }}
              >
                <ToggleButton value="lista" sx={{ px: 1.1, gap: 0.5, fontSize: "0.72rem", fontWeight: 700 }}>
                  <LayoutGrid size={13} />
                  Lista
                </ToggleButton>
                <ToggleButton value="progresion" sx={{ px: 1.1, gap: 0.5, fontSize: "0.72rem", fontWeight: 700 }}>
                  <LineChartIcon size={13} />
                  Progresión
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Stack>
          <Collapse in={filtersOpen}>
            <Paper variant="outlined" sx={{ p: 1.25, mt: 1, borderRadius: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
                <TextField
                  size="small"
                  placeholder="Buscar torneo..."
                  value={torneoSearch}
                  onChange={(e) => setTorneoSearch(e.target.value)}
                  sx={{ flex: 1, width: "100%" }}
                />
                <Stack direction="row" spacing={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
                  <TextField
                    size="small"
                    placeholder="Año"
                    value={anioFiltro}
                    onChange={(e) => setAnioFiltro(e.target.value)}
                    sx={{ width: { xs: 80, sm: 90 } }}
                  />
                  <FormControl size="small" sx={{ flex: 1, minWidth: 160 }}>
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
                        setAnioFiltro("");
                        setCatFiltro([]);
                        setTorneoSearch("");
                        setSelectedTorneoIds([]);
                        setSoloTitulos(false);
                      }}
                      sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1.5, px: 1 }}
                    >
                      <RotateCcw size={16} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </Paper>
          </Collapse>
        </Box>

        {/* Scrollable Tournament List OR Progression Charts */}
        {viewMode === "progresion" ? (
          <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
            {progresionData.localesSeries.length === 0 && progresionData.copasSeries.length === 0 ? (
              <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                <Typography color="text.secondary">Sin torneos para graficar con los filtros actuales</Typography>
              </Paper>
            ) : (
              <Stack spacing={1.5}>
                {/* Legend: stage colors when 1 category, category colors when multiple */}
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap>
                  <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                    {progresionData.catMeta.length === 1
                      ? PLAYOFF_LEGEND.map(([lbl, col]) => (
                          <Stack key={lbl} direction="row" spacing={0.45} alignItems="center">
                            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: col }} />
                            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                              {lbl}
                            </Typography>
                          </Stack>
                        ))
                      : progresionData.catMeta.map((c) => (
                          <Stack key={c.key} direction="row" spacing={0.5} alignItems="center">
                            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: c.color }} />
                            <Typography variant="caption" fontWeight={700} color="text.primary">
                              {c.name}
                            </Typography>
                          </Stack>
                        ))}
                  </Stack>
                  {progresionData.avgPos !== null && (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Prom. tabla: ${progresionData.avgPos}°`}
                      sx={{ height: 22, fontWeight: 700, fontSize: "0.7rem" }}
                    />
                  )}
                </Stack>

                {progresionData.localesSeries.length > 0 && (
                  <>
                    {/* 1. Regular Season Table Position — One line per category */}
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                      <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        Posición en Tabla Regular — Solo Torneos Locales (1° arriba)
                      </Typography>
                      <Box sx={{ width: "100%", height: 195 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={progresionData.localesSeries}
                            syncId="dt-prog"
                            margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                            <XAxis
                              dataKey="period"
                              tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                              axisLine={{ stroke: theme.palette.divider }}
                              tickLine={false}
                            />
                            <YAxis
                              reversed
                              domain={[1, progresionData.maxPos]}
                              allowDecimals={false}
                              tickFormatter={(v) => `${v}°`}
                              tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <RechartsTooltip
                              cursor={{
                                stroke:
                                  theme.palette.mode === "dark"
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(30, 86, 153, 0.25)",
                                strokeDasharray: "3 3",
                              }}
                              content={<ProgresionTooltip catMeta={progresionData.localesCats} />}
                            />
                            {progresionData.avgPos !== null && (
                              <ReferenceLine
                                y={progresionData.avgPos}
                                stroke={theme.palette.warning.main}
                                strokeDasharray="4 4"
                                strokeOpacity={0.65}
                              />
                            )}
                            {progresionData.localesCats.map((c) => (
                              <Line
                                key={`line-${c.key}`}
                                type="monotone"
                                name={c.name}
                                dataKey={`pos_${c.key}`}
                                connectNulls
                                stroke={c.color}
                                strokeWidth={2.5}
                                activeDot={{
                                  r: 7,
                                  strokeWidth: 2,
                                  stroke: "#fff",
                                  cursor: "pointer",
                                  onClick: (_, p) => {
                                    const raw = p?.payload?.[`raw_${c.key}`];
                                    if (raw) setTorneoPartidosModal(raw);
                                  },
                                }}
                                dot={(props) => {
                                  const { cx, cy, payload, index } = props;
                                  if (cx == null || cy == null) return null;
                                  const raw = payload[`raw_${c.key}`];
                                  const isChamp = Number(raw?.esCampeon) === 1;
                                  return (
                                    <circle
                                      key={`dot-${c.key}-${index}`}
                                      cx={cx}
                                      cy={cy}
                                      r={isChamp ? 7 : 5}
                                      fill={isChamp ? "#F59E0B" : c.color}
                                      stroke={theme.palette.background.paper}
                                      strokeWidth={2}
                                      style={{ cursor: "pointer" }}
                                      onClick={() => {
                                        if (raw) setTorneoPartidosModal(raw);
                                      }}
                                    />
                                  );
                                }}
                              />
                            ))}
                          </LineChart>
                        </ResponsiveContainer>
                      </Box>
                    </Paper>

                    {/* 2. PlayOff Stage Reached (Locales) — Grouped bars per category */}
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                      <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        Instancia Alcanzada en PlayOff — Torneos Locales
                      </Typography>
                      <Box sx={{ width: "100%", height: 155 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={progresionData.playoffLocalesSeries}
                            syncId="dt-prog"
                            margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                            <XAxis
                              dataKey="period"
                              tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                              axisLine={{ stroke: theme.palette.divider }}
                              tickLine={false}
                            />
                            <YAxis
                              domain={[0, 6]}
                              ticks={[0, 1, 2, 3, 4, 5, 6]}
                              tickFormatter={(v) => PLAYOFF_RANK_LABELS[v] || ""}
                              tick={{ fontSize: 10.5, fill: theme.palette.text.secondary }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <RechartsTooltip
                              cursor={{
                                fill:
                                  theme.palette.mode === "dark"
                                    ? "rgba(255, 255, 255, 0.08)"
                                    : "rgba(30, 86, 153, 0.08)",
                                radius: 6,
                              }}
                              content={<ProgresionTooltip catMeta={progresionData.playoffLocalesCats} />}
                            />
                            {progresionData.playoffLocalesCats.map((c) => (
                              <Bar
                                key={`bar-${c.key}`}
                                name={c.name}
                                dataKey={`po_${c.key}`}
                                fill={c.color}
                                radius={[5, 5, 0, 0]}
                                maxBarSize={32}
                                style={{ cursor: "pointer" }}
                                onClick={(barData) => {
                                  const raw = barData?.payload?.[`raw_${c.key}`];
                                  if (raw) setTorneoPartidosModal(raw);
                                }}
                              >
                                {progresionData.playoffLocalesCats.length === 1 &&
                                  progresionData.playoffLocalesSeries.map((entry, idx) => (
                                    <Cell
                                      key={`loc-cell-${entry.period}-${idx}`}
                                      fill={getPlayoffColor(Number(entry[`po_${c.key}`] ?? 0))}
                                    />
                                  ))}
                              </Bar>
                            ))}
                          </BarChart>
                        </ResponsiveContainer>
                      </Box>
                    </Paper>
                  </>
                )}

                {/* 3. Div. de Honor, Copas y Nacionales — Grouped bars per category */}
                {progresionData.copasSeries.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2.5 }}>
                    <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                      Instancia Alcanzada — Div. de Honor, Copas y Nacionales
                    </Typography>
                    <Box sx={{ width: "100%", height: 165 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={progresionData.copasSeries}
                          margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                          <XAxis
                            dataKey="period"
                            tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                            axisLine={{ stroke: theme.palette.divider }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, 6]}
                            ticks={[0, 1, 2, 3, 4, 5, 6]}
                            tickFormatter={(v) => PLAYOFF_RANK_LABELS[v] || ""}
                            tick={{ fontSize: 10.5, fill: theme.palette.text.secondary }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <RechartsTooltip
                            cursor={{
                              fill:
                                theme.palette.mode === "dark"
                                  ? "rgba(255, 255, 255, 0.08)"
                                  : "rgba(30, 86, 153, 0.08)",
                              radius: 6,
                            }}
                            content={<ProgresionTooltip catMeta={progresionData.copasCats} />}
                          />
                          {progresionData.copasCats.map((c) => (
                            <Bar
                              key={`cn-bar-${c.key}`}
                              name={c.name}
                              dataKey={`po_${c.key}`}
                              fill={c.color}
                              radius={[5, 5, 0, 0]}
                              maxBarSize={36}
                              style={{ cursor: "pointer" }}
                              onClick={(barData) => {
                                const raw = barData?.payload?.[`raw_${c.key}`];
                                if (raw) setTorneoPartidosModal(raw);
                              }}
                            >
                              {progresionData.copasCats.length === 1 &&
                                progresionData.copasSeries.map((entry, idx) => (
                                  <Cell
                                    key={`cn-cell-${entry.period}-${idx}`}
                                    fill={getPlayoffColor(Number(entry[`po_${c.key}`] ?? 0))}
                                  />
                                ))}
                            </Bar>
                          ))}
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </Paper>
                )}
              </Stack>
            )}
          </Box>
        ) : (
        <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
          <Stack spacing={2}>
            {byYear.map(([year, tournaments]) => (
              <Box key={year}>
                <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                  <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: "primary.main" }} />
                  <Typography variant="subtitle2" fontWeight={800}>
                    {year}
                  </Typography>
                  <Chip
                    size="small"
                    label={tournaments.length}
                    sx={{ height: 20, fontWeight: 700, bgcolor: "action.hover" }}
                  />
                </Stack>
                <Grid container spacing={1.25}>
                  {tournaments.map((t) => {
                    const effColor = getEfectividadColor(t.efectividad);
                    const isChamp = Number(t.esCampeon) === 1;
                    const isSelected = selectedTorneoIds.includes(t.torneoId);
                    return (
                      <Grid size={{ xs: 12, sm: 6 }} key={t.torneoId}>
                        <Card
                          variant="outlined"
                          sx={{
                            borderRadius: 2.5,
                            borderWidth: isSelected ? 2 : 1,
                            borderColor: isSelected
                              ? "primary.main"
                              : isChamp
                                ? "warning.main"
                                : "divider",
                            bgcolor: isSelected ? "rgba(30, 86, 153, 0.08)" : "background.paper",
                            transition: "border-color 0.15s, box-shadow 0.15s, background-color 0.15s",
                            "&:hover": { borderColor: "primary.main", boxShadow: 2 },
                          }}
                        >
                          <CardActionArea
                            onClick={() => toggleTorneoSelection(t.torneoId)}
                            sx={{ p: 1.5 }}
                          >
                            <Stack spacing={1}>
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                                <Box minWidth={0} flex={1}>
                                  <Stack direction="row" spacing={0.75} alignItems="center">
                                    <Typography variant="subtitle2" fontWeight={800} noWrap>
                                      {t.torneoNombre}
                                    </Typography>
                                    {isChamp && (
                                      <Tooltip title="Campeón">
                                        <Box sx={{ color: "warning.main", display: "flex", flexShrink: 0 }}>
                                          <Trophy size={15} />
                                        </Box>
                                      </Tooltip>
                                    )}
                                  </Stack>
                                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                    {t.categoria || "-"}
                                    {t.posicionRegular ? ` · ${t.posicionRegular}°/${t.totalEquipos}` : ""}
                                    {t.etapaPlayoffLabel ? ` · ${t.etapaPlayoffLabel}` : ""}
                                  </Typography>
                                </Box>
                                <Stack direction="row" spacing={0.5} alignItems="center" flexShrink={0}>
                                  <Chip
                                    size="small"
                                    color={effColor}
                                    variant="outlined"
                                    label={`${t.efectividad}%`}
                                    sx={{ fontWeight: 800, height: 22 }}
                                  />
                                  <Tooltip title="Ver historial de partidos">
                                    <IconButton
                                      size="small"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setTorneoPartidosModal(t);
                                      }}
                                      sx={{
                                        width: 24,
                                        height: 24,
                                        color: "text.secondary",
                                        "&:hover": { color: "primary.main" },
                                      }}
                                    >
                                      <ListOrdered size={14} />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Ir al torneo">
                                    <IconButton
                                      size="small"
                                      component={RouterLink}
                                      to={`/torneos/${t.torneoId}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onClose();
                                      }}
                                      sx={{
                                        width: 24,
                                        height: 24,
                                        color: "text.secondary",
                                        "&:hover": { color: "primary.main" },
                                      }}
                                    >
                                      <ExternalLink size={14} />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </Stack>

                              <LinearProgress
                                variant="determinate"
                                value={Math.min(100, Math.max(0, Number(t.efectividad || 0)))}
                                color={effColor}
                                sx={{ height: 6, borderRadius: 3 }}
                              />

                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{
                                  px: 1,
                                  py: 0.5,
                                  borderRadius: 1.5,
                                  bgcolor: "action.hover",
                                  fontSize: "0.75rem",
                                }}
                              >
                                {[
                                  ["PJ", t.pj],
                                  ["PG", t.pg],
                                  ["PE", t.pe],
                                  ["PP", t.pp],
                                  ["GF", t.gf],
                                  ["GC", t.gc],
                                ].map(([lbl, val]) => (
                                  <Box key={lbl} textAlign="center">
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      sx={{ fontSize: "0.62rem", fontWeight: 700, display: "block" }}
                                    >
                                      {lbl}
                                    </Typography>
                                    <Typography variant="caption" fontWeight={800}>
                                      {val}
                                    </Typography>
                                  </Box>
                                ))}
                              </Stack>
                            </Stack>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            ))}
            {data && byYear.length === 0 && (
              <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                <Typography color="text.secondary">Sin torneos para mostrar con los filtros actuales</Typography>
              </Paper>
            )}
          </Stack>
        </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5, flexShrink: 0, borderTop: "1px solid", borderColor: "divider" }}>
        <Button onClick={onClose} color="inherit">
          Cerrar
        </Button>
      </DialogActions>

      {/* Modal: Historial de partidos del torneo */}
      <Dialog
        open={Boolean(torneoPartidosModal)}
        onClose={() => setTorneoPartidosModal(null)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              height: { xs: "86vh", sm: "80vh" },
              maxHeight: 700,
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        {torneoPartidosModal && (
          <>
            <Box
              sx={{
                flexShrink: 0,
                px: { xs: 2, sm: 3 },
                py: { xs: 1.5, sm: 2 },
                background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
              }}
            >
              <Box minWidth={0} flex={1}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Typography variant="h6" fontWeight={800} noWrap sx={{ fontSize: { xs: "1rem", sm: "1.2rem" } }}>
                    {torneoPartidosModal.torneoNombre} ({torneoPartidosModal.torneoFecha})
                  </Typography>
                  {Number(torneoPartidosModal.esCampeon) === 1 && (
                    <Box sx={{ color: "#fbbf24", display: "flex", flexShrink: 0 }}>
                      <Trophy size={18} />
                    </Box>
                  )}
                </Stack>
                <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 600 }}>
                  {torneoPartidosModal.categoria || "-"} · {torneoPartidosModal.pg}G · {torneoPartidosModal.pe}E · {torneoPartidosModal.pp}P · GF {torneoPartidosModal.gf} - GC {torneoPartidosModal.gc} · {torneoPartidosModal.efectividad}%
                </Typography>
              </Box>
              <Tooltip title="Cerrar">
                <IconButton onClick={() => setTorneoPartidosModal(null)} sx={{ color: "#fff" }}>
                  <X size={20} />
                </IconButton>
              </Tooltip>
            </Box>

            <DialogContent dividers sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: { xs: 1.25, sm: 2 } }}>
              {Array.isArray(torneoPartidosModal.partidos) && torneoPartidosModal.partidos.length > 0 ? (
                <Stack spacing={0.75}>
                  {torneoPartidosModal.partidos.map((m) => {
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
                    return (
                      <Paper
                        key={m.id}
                        variant="outlined"
                        component={isAdmin ? RouterLink : "div"}
                        to={isAdmin ? `/partidos/${m.id}` : undefined}
                        onClick={
                          isAdmin
                            ? () => {
                              setTorneoPartidosModal(null);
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
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: { sm: 130 }, fontWeight: 600 }}>
                          {formatFechaLabel(m.fechaNro, m.cantFecha, m.fase, true)} · {String(m.fecha || "").slice(0, 10)}
                        </Typography>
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
                                ({m.penalesLocal} - {m.penalesVisitante})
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
                      </Paper>
                    );
                  })}
                </Stack>
              ) : (
                <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                  <Typography color="text.secondary">Sin partidos cerrados registrados en este torneo</Typography>
                </Paper>
              )}
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.25, flexShrink: 0 }}>
              <Button onClick={() => setTorneoPartidosModal(null)} color="inherit">
                Cerrar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Dialog>
  );
};
