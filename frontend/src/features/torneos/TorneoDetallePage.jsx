import { Fragment, useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ArrowLeft, CheckCircle, ChevronDown, ChevronUp, ClipboardList, History, LockOpen, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { Link as RouterLink, useParams, useSearchParams } from "react-router-dom";
import apiClient, { apiUrl } from "../../api/client";
import { DateTimePickerField } from "../../components/DateTimePickerField";
import { useAuth } from "../../context/AuthContext";
import { formatFechaLabel, isPlayoffMatch } from "../../utils/playoffLabels";
import { JugadorHistorialDialog } from "./JugadorHistorialDialog";

const EMPTY_PARTIDO = {
  fecha: "",
  fechaNro: 1,
  equipoLocalId: "",
  golesLocal: 0,
  equipoVisitanteId: "",
  golesVisitante: 0,
  video: "",
};

function getSancionBadges(r, torneo) {
  const badges = [];
  const am = Number(r.amarilla || 0);
  const az = Number(r.azul || 0);
  const susp = Number(r.suspendido || 0);
  const asignadas = Number(r.fechasAsignadas || 0);
  const cumplidas = Number(r.fechasCumplidasAzul || 0);
  const restantes = Number(r.fechasRestantesAzul || 0);
  const isReglamentoEstricto =
    Number(torneo?.tipo ?? 0) === 0 &&
    (Number(torneo?.copa ?? 0) === 0 || /copa\s*mendoza/i.test(torneo?.nombre || ""));
  const isC15C17 = /c\s*15|c\s*17/i.test(torneo?.tipoCategoriaNombre || "");

  // 1. Estado de Tarjeta Azul (AZD)
  if (asignadas > 0) {
    if (restantes === 0) {
      badges.push({ label: `AZD: Cumplió (${cumplidas}/${asignadas})`, color: "success", variant: "outlined" });
    } else {
      badges.push({
        label: `AZD: ${cumplidas}/${asignadas} (Falta${restantes > 1 ? "n" : ""} ${restantes})`,
        color: isReglamentoEstricto ? "error" : "warning",
        variant: "filled",
      });
    }
  } else if (az > 0 && susp > 0) {
    badges.push(
      isReglamentoEstricto
        ? { label: `AZD (${susp} f.) — No pagable`, color: "error", variant: "filled" }
        : { label: `AZD (${susp} f.) — Pagable`, color: "warning", variant: "filled" }
    );
  }

  // 2. Estado de Tarjetas Amarillas (4ta / 8va / 12ma)
  if (am >= 4) {
    const tramo = am >= 12 ? "12ma" : am >= 8 ? "8va" : "4ta";
    if (Number(r.sancionEspecial) === 1) {
      badges.push({ label: `${tramo} Am. — Pagó`, color: "success", variant: "outlined" });
    } else if (r.estadoSancion === "CUMPLIO") {
      badges.push({ label: `${tramo} Am. — Cumplió`, color: "success", variant: "outlined" });
    } else if (am >= 12) {
      badges.push(
        isReglamentoEstricto
          ? { label: "12ma Am. — Cumple fecha (no pagable)", color: "error", variant: "filled" }
          : { label: "12ma Am. — Cumple o paga", color: "warning", variant: "filled" }
      );
    } else {
      badges.push(
        isReglamentoEstricto && isC15C17
          ? { label: `${tramo} Am. — Cumple fecha`, color: "error", variant: "filled" }
          : { label: `${tramo} Am. — Cumple o paga`, color: "warning", variant: "filled" }
      );
    }
  } else if (am > 0 && am % 4 === 3) {
    badges.push({ label: `En capilla (${am} Am.)`, color: "warning", variant: "outlined" });
  } else if (r.estadoSancion === "DEBE" && badges.length === 0) {
    badges.push({ label: "DEBE", color: "error", variant: "outlined" });
  }

  return badges;
}

export const TorneoDetallePage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isAdmin, canWrite } = useAuth();

  const [torneo, setTorneo] = useState(null);
  const [partidos, setPartidos] = useState([]);
  const [plantel, setPlantel] = useState([]);
  const [tab, setTab] = useState(
    searchParams.get("tab") === "plantel" && isAuthenticated ? 2 : 0
  );
  const [fechaNro, setFechaNro] = useState("all");
  const [error, setError] = useState("");

  const [plSortBy, setPlSortBy] = useState("jugador");
  const [plSortDir, setPlSortDir] = useState("asc");
  const [posSortBy, setPosSortBy] = useState("pt");
  const [posSortDir, setPosSortDir] = useState("desc");
  const [histPersonaId, setHistPersonaId] = useState(null);
  const [expandedPenales, setExpandedPenales] = useState({});
  const [soloTalleres, setSoloTalleres] = useState(false);
  const [tablaGeneral, setTablaGeneral] = useState([]);

  // Modal partido
  const [partidoOpen, setPartidoOpen] = useState(false);
  const [editingPartidoId, setEditingPartidoId] = useState(null);
  const [partidoForm, setPartidoForm] = useState(EMPTY_PARTIDO);

  const loadTorneo = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get(`/torneos/${id}`);
      setTorneo(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando torneo");
    }
  }, [id]);

  const loadPartidos = useCallback(async () => {
    try {
      const { data } = await apiClient.get(`/torneos/${id}/partidos`, {
        params: { fechaNro },
      });
      setPartidos(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando partidos");
    }
  }, [id, fechaNro]);

  useEffect(() => {
    loadTorneo();
  }, [loadTorneo]);

  useEffect(() => {
    loadPartidos();
  }, [loadPartidos]);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiClient
      .get(`/planilla/torneo/${id}/plantel`)
      .then(({ data }) => setPlantel(data))
      .catch(() => { });
  }, [id, isAuthenticated]);

  const handleToggleCerrar = async (p) => {
    setError("");
    try {
      await apiClient.post(`/torneos/partidos/${p.id}/cerrar`, {
        equipoLocalId: p.equipoLocalId,
        equipoVisitanteId: p.equipoVisitanteId,
        golesLocal: p.golesLocal,
        golesVisitante: p.golesVisitante,
        fecha: p.fecha,
      });
      await Promise.all([loadTorneo(), loadPartidos()]);
    } catch (err) {
      setError(err.response?.data?.error || "Error al cerrar/reabrir partido");
    }
  };

  const openNewPartido = () => {
    setEditingPartidoId(null);
    setPartidoForm({
      ...EMPTY_PARTIDO,
      fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
      fechaNro: fechaNro === "all" ? 1 : Number(fechaNro),
    });
    setPartidoOpen(true);
  };

  const openEditPartido = (p) => {
    setEditingPartidoId(p.id);
    setPartidoForm({
      fecha: p.fecha,
      fechaNro: p.fechaNro,
      equipoLocalId: p.equipoLocalId,
      golesLocal: p.golesLocal,
      equipoVisitanteId: p.equipoVisitanteId,
      golesVisitante: p.golesVisitante,
      video: p.video || "",
    });
    setPartidoOpen(true);
  };

  const handleQuickUpdatePartido = async (p, patch) => {
    if (p.cerrado === 1 || !canWrite) return;
    try {
      await apiClient.put(`/torneos/partidos/${p.id}`, {
        fecha: patch.fecha ?? p.fecha,
        fechaNro: p.fechaNro,
        equipoLocalId: p.equipoLocalId,
        golesLocal: Number(patch.golesLocal ?? p.golesLocal ?? 0),
        equipoVisitanteId: p.equipoVisitanteId,
        golesVisitante: Number(patch.golesVisitante ?? p.golesVisitante ?? 0),
        penalesLocal: Number(patch.penalesLocal ?? p.penalesLocal ?? 0),
        penalesVisitante: Number(patch.penalesVisitante ?? p.penalesVisitante ?? 0),
        cancha: p.cancha || "",
        cerrado: p.cerrado ?? 0,
      });
      await Promise.all([loadTorneo(), loadPartidos()]);
    } catch (err) {
      setError(err.response?.data?.error || "Error actualizando partido");
    }
  };

  const handleSavePartido = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingPartidoId) {
        await apiClient.put(`/torneos/partidos/${editingPartidoId}`, partidoForm);
      } else {
        await apiClient.post(`/torneos/${id}/partidos`, partidoForm);
      }
      setPartidoOpen(false);
      await Promise.all([loadTorneo(), loadPartidos()]);
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando partido");
    }
  };

  const handleDeletePartido = async (p) => {
    if (!window.confirm("¿Eliminar este partido?")) return;
    await apiClient.delete(`/torneos/partidos/${p.id}`);
    await Promise.all([loadTorneo(), loadPartidos()]);
  };

  const posiciones = torneo?.posiciones || [];
  const isEncuentro = torneo && torneo.tipoCategoriaId >= 1 && torneo.tipoCategoriaId <= 4;
  const isNacional = torneo && torneo.tipo === 1;
  const isCopa = torneo && (torneo.copa === 1 || (!isEncuentro && posiciones.length === 0));

  const formatLabel = isEncuentro
    ? "Encuentro (Horario y Sede)"
    : isNacional
      ? "Nacional · 2 pts/victoria"
      : isCopa
        ? "Copa"
        : "Torneo Local · 3 pts/victoria";

  const effectiveTab = isEncuentro ? 1 : tab;
  const isC15C17C20Local = Boolean(
    torneo &&
    torneo.copa === 0 &&
    torneo.tipo === 0 &&
    /c\s*15|c\s*17|c\s*20/i.test(torneo.tipoCategoriaNombre || "")
  );
  const isPrimeraGeneral = Boolean(
    torneo &&
    torneo.copa === 0 &&
    torneo.tipo === 0 &&
    /primera\s*(a|b)/i.test(torneo.tipoCategoriaNombre || "") &&
    /fsp|serie\s*a/i.test(torneo.nombre || "")
  );
  const showTablaGeneralTab = isC15C17C20Local || isPrimeraGeneral;
  const isSeniorOro = Boolean(
    torneo &&
    torneo.copa === 0 &&
    torneo.tipo === 0 &&
    /senior/i.test(torneo.tipoCategoriaNombre || "") &&
    /oro/i.test(torneo.nombre || "")
  );
  const isSeniorVetBronce = Boolean(
    torneo &&
    torneo.copa === 0 &&
    torneo.tipo === 0 &&
    ((/senior/i.test(torneo.tipoCategoriaNombre || "") && /bronce/i.test(torneo.nombre || "")) ||
      (/veterano/i.test(torneo.tipoCategoriaNombre || "") && /plata/i.test(torneo.nombre || "")))
  );
  const tgDivisional = /oro/i.test(torneo?.nombre || "")
    ? "ORO"
    : /plata/i.test(torneo?.nombre || "")
      ? "PLATA"
      : /bronce/i.test(torneo?.nombre || "")
        ? "BRONCE"
        : "ALL";
  const tgSemestre = isPrimeraGeneral
    ? "ALL"
    : /apertura/i.test(torneo?.nombre || "")
      ? "APERTURA"
      : /clausura/i.test(torneo?.nombre || "")
        ? "CLAUSURA"
        : "ALL";

  useEffect(() => {
    if (effectiveTab !== 3 || !torneo || !showTablaGeneralTab) return;
    apiClient
      .get("/torneos/tabla-general", {
        params: {
          fecha: torneo.fecha,
          divisional: tgDivisional,
          semestre: tgSemestre,
          tipoCategoriaId: isPrimeraGeneral ? torneo.tipoCategoriaId : undefined,
        },
      })
      .then(({ data }) => setTablaGeneral(Array.isArray(data) ? data : []))
      .catch(() => setTablaGeneral([]));
  }, [effectiveTab, torneo, showTablaGeneralTab, isPrimeraGeneral, tgDivisional, tgSemestre]);
  const hasZonas = Boolean(isNacional || (torneo?.zona || 0) > 0 || (torneo?.cantZonas || 0) > 0);

  const finalMatch = partidos.find((p) => Number(p.fechaNro) === 21 && p.cerrado === 1);
  let subcampeonId = 0;
  if (finalMatch) {
    if (finalMatch.golesLocal > finalMatch.golesVisitante) {
      subcampeonId = finalMatch.equipoVisitanteId;
    } else if (finalMatch.golesVisitante > finalMatch.golesLocal) {
      subcampeonId = finalMatch.equipoLocalId;
    } else if ((finalMatch.penalesLocal || 0) > (finalMatch.penalesVisitante || 0)) {
      subcampeonId = finalMatch.equipoVisitanteId;
    } else if ((finalMatch.penalesVisitante || 0) > (finalMatch.penalesLocal || 0)) {
      subcampeonId = finalMatch.equipoLocalId;
    }
  }

  const handlePosSort = (col) => {
    if (posSortBy === col) {
      setPosSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setPosSortBy(col);
      setPosSortDir(col === "equipoNombre" ? "asc" : "desc");
    }
  };

  const sortPosList = (list) => {
    if (posSortBy !== "pt" || posSortDir !== "desc") {
      return [...list].sort((a, b) => {
        const dir = posSortDir === "asc" ? 1 : -1;
        if (posSortBy === "equipoNombre") {
          const na = a.equipoNombre || a.clubNombre || "";
          const nb = b.equipoNombre || b.clubNombre || "";
          return na.localeCompare(nb, "es") * dir;
        }
        const diff = ((Number(a[posSortBy]) || 0) - (Number(b[posSortBy]) || 0)) * dir;
        if (diff !== 0) return diff;
        return (Number(b.dif) || 0) - (Number(a.dif) || 0);
      });
    }

    const byPts = new Map();
    for (const r of list) {
      const pt = Number(r.pt) || 0;
      if (!byPts.has(pt)) byPts.set(pt, []);
      byPts.get(pt).push(r);
    }

    const sortedPts = Array.from(byPts.keys()).sort((a, b) => b - a);
    const result = [];
    for (const pt of sortedPts) {
      const group = byPts.get(pt);
      if (group.length === 2) {
        const [a, b] = group;
        const h2h = partidos.filter(
          (p) =>
            p.cerrado === 1 &&
            !isPlayoffMatch(p.fechaNro, torneo?.cantFecha, torneo?.fase) &&
            ((p.equipoLocalId === a.equipoId && p.equipoVisitanteId === b.equipoId) ||
              (p.equipoLocalId === b.equipoId && p.equipoVisitanteId === a.equipoId))
        );
        let aScore = 0;
        let bScore = 0;
        for (const m of h2h) {
          const aGoals = m.equipoLocalId === a.equipoId ? m.golesLocal : m.golesVisitante;
          const bGoals = m.equipoLocalId === b.equipoId ? m.golesLocal : m.golesVisitante;
          if (aGoals > bGoals) aScore += 1;
          else if (bGoals > aGoals) bScore += 1;
        }
        if (aScore !== bScore) {
          result.push(aScore > bScore ? a : b, aScore > bScore ? b : a);
          continue;
        }
      }
      group.sort((a, b) => {
        const difDiff = (Number(b.dif) || 0) - (Number(a.dif) || 0);
        if (difDiff !== 0) return difDiff;
        const gfDiff = (Number(b.gf) || 0) - (Number(a.gf) || 0);
        if (gfDiff !== 0) return gfDiff;
        return (a.equipoNombre || a.clubNombre || "").localeCompare(b.equipoNombre || b.clubNombre || "", "es");
      });
      result.push(...group);
    }
    return result;
  };

  const handlePlSort = (col) => {
    if (plSortBy === col) {
      setPlSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setPlSortBy(col);
      setPlSortDir(col === "jugador" ? "asc" : "desc");
    }
  };

  const sortedPl = [...plantel].sort((a, b) => {
    const dir = plSortDir === "asc" ? 1 : -1;
    if (plSortBy === "jugador") {
      const na = `${a.apellido || ""}, ${a.nombre || ""}`;
      const nb = `${b.apellido || ""}, ${b.nombre || ""}`;
      return na.localeCompare(nb, "es") * dir;
    }
    return ((Number(a[plSortBy]) || 0) - (Number(b[plSortBy]) || 0)) * dir;
  });

  return (
    <Stack spacing={2.5}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ fontSize: "13px" }}>
        <Button component={RouterLink} to="/torneos" size="small" sx={{ p: 0, minWidth: 0 }}>
          Torneos
        </Button>
        <Typography color="text.primary" fontSize="13px" fontWeight={600}>
          {torneo ? `${torneo.nombre} (${torneo.fecha})` : "Detalle"}
        </Typography>
      </Breadcrumbs>

      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Button component={RouterLink} to="/torneos" startIcon={<ArrowLeft size={16} />} variant="outlined" size="small">
            Torneos
          </Button>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {torneo ? `${torneo.nombre} (${torneo.fecha})` : "Cargando torneo..."}
            </Typography>
            {torneo && (
              <Typography variant="body2" color="text.secondary">
                {torneo.tipoCategoriaNombre} · {formatLabel}
                {torneo.campeonNombre ? ` · Campeón: ${torneo.campeonNombre}` : ""}
              </Typography>
            )}
          </Box>
        </Stack>
        {torneo && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {torneo.campeonNombre && <Chip label={`Campeón: ${torneo.campeonNombre}`} color="warning" />}
            {torneo.campeon1Nombre && <Chip label={`Campeón Z1: ${torneo.campeon1Nombre}`} color="warning" variant="outlined" />}
            {torneo.campeon2Nombre && <Chip label={`Campeón Z2: ${torneo.campeon2Nombre}`} color="warning" variant="outlined" />}
            <Chip
              label={torneo.estado === 1 ? "Finalizado" : "En curso"}
              color={torneo.estado === 1 ? "default" : "success"}
            />
          </Stack>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={effectiveTab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          {!isEncuentro && <Tab label="Tabla de Posiciones" value={0} />}
          <Tab label={isEncuentro ? "Encuentros (Horario y Sede)" : "Fixture / Partidos"} value={1} />
          {isAuthenticated && <Tab label="Plantel y Sanciones" value={2} />}
          {showTablaGeneralTab && (
            <Tab label={isPrimeraGeneral ? "Tabla General (Anual)" : "Tabla General (C15-C20)"} value={3} />
          )}
        </Tabs>
      </Paper>

      {effectiveTab === 3 && showTablaGeneralTab && (
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Typography variant="subtitle2" fontWeight={700}>
              {isPrimeraGeneral
                ? `Tabla General ${torneo?.tipoCategoriaNombre} · Apertura + Clausura (${torneo?.fecha})`
                : `Tabla General C15 + C17 + C20 · ${tgDivisional !== "ALL" ? tgDivisional : ""} ${tgSemestre !== "ALL" ? tgSemestre : ""} (${torneo?.fecha})`}
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              color={isPrimeraGeneral || tgDivisional === "ORO" ? "error" : tgDivisional === "BRONCE" ? "success" : "default"}
              label={
                isPrimeraGeneral
                  ? "Últimos 2: Descenso · 2 anteriores: Promoción"
                  : tgDivisional === "ORO"
                    ? "Oro: 2 descensos por tabla general"
                    : tgDivisional === "BRONCE"
                      ? "Bronce: 1 ascenso por tabla general"
                      : "Plata: ascensos y descensos"
              }
            />
          </Stack>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Club</TableCell>
                  <TableCell align="right">PT</TableCell>
                  <TableCell align="right">PJ</TableCell>
                  <TableCell align="right">G</TableCell>
                  <TableCell align="right">E</TableCell>
                  <TableCell align="right">P</TableCell>
                  <TableCell align="right">GF</TableCell>
                  <TableCell align="right">GC</TableCell>
                  <TableCell align="right">DIF</TableCell>
                  <TableCell align="center" />
                </TableRow>
              </TableHead>
              <TableBody>
                {tablaGeneral.map((r, idx) => {
                  const isTalleres = r.clubId === 1 || /talleres/i.test(r.clubNombre || "");
                  const isAscenso = !isPrimeraGeneral && tgDivisional === "BRONCE" && idx === 0;
                  const isDescenso =
                    (isPrimeraGeneral || tgDivisional === "ORO") &&
                    tablaGeneral.length >= 2 &&
                    idx >= tablaGeneral.length - 2;
                  const isPromocion =
                    isPrimeraGeneral &&
                    tablaGeneral.length >= 4 &&
                    idx >= tablaGeneral.length - 4 &&
                    idx < tablaGeneral.length - 2;
                  return (
                    <TableRow
                      key={r.clubId}
                      hover
                      sx={{
                        bgcolor: isTalleres
                          ? "rgba(30, 86, 153, 0.16)"
                          : isAscenso
                            ? "rgba(46, 125, 50, 0.12)"
                            : isDescenso
                              ? "rgba(211, 47, 47, 0.12)"
                              : isPromocion
                                ? "rgba(237, 108, 2, 0.12)"
                                : undefined,
                      }}
                    >
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: isTalleres ? 800 : 600 }}>{r.clubNombre}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: "primary.main" }}>
                        {r.pt}
                      </TableCell>
                      <TableCell align="right">{r.pj}</TableCell>
                      <TableCell align="right">{r.g}</TableCell>
                      <TableCell align="right">{r.e}</TableCell>
                      <TableCell align="right">{r.p}</TableCell>
                      <TableCell align="right">{r.gf}</TableCell>
                      <TableCell align="right">{r.gc}</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          fontWeight: 600,
                          color: r.dif > 0 ? "success.main" : r.dif < 0 ? "error.main" : "text.secondary",
                        }}
                      >
                        {r.dif > 0 ? `+${r.dif}` : r.dif}
                      </TableCell>
                      <TableCell align="center">
                        {isAscenso && <Chip label="Ascenso" size="small" color="success" />}
                        {isPromocion && <Chip label="Promoción" size="small" color="warning" />}
                        {isDescenso && <Chip label="Descenso" size="small" color="error" />}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {tablaGeneral.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} align="center">
                      Sin datos de tabla general
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}

      {effectiveTab === 0 && !isEncuentro && (() => {
        const splitByZona = hasZonas || posiciones.some((r) => Boolean(r.zona));
        const groups = splitByZona
          ? Array.from(
            posiciones.reduce((map, r) => {
              const z = r.zona || "Única";
              if (!map.has(z)) map.set(z, []);
              map.get(z).push(r);
              return map;
            }, new Map())
          )
          : [[null, posiciones]];

        const posCols = [
          ["equipoNombre", "Equipo", "left"],
          ["pt", "PT", "right"],
          ["pj", "PJ", "right"],
          ["g", "G", "right"],
          ["e", "E", "right"],
          ["p", "P", "right"],
          ["gf", "GF", "right"],
          ["gc", "GC", "right"],
          ["dif", "DIF", "right"],
        ];

        return (
          <Stack spacing={2.5}>
            {groups.map(([zonaName, rawList]) => {
              const list = sortPosList(rawList);
              return (
                <Box key={zonaName || "unica"}>
                  {zonaName && (
                    <Typography variant="subtitle2" fontWeight={800} mb={1} color="primary.main">
                      Zona {zonaName}
                    </Typography>
                  )}
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>#</TableCell>
                          {posCols.map(([key, label, align]) => (
                            <TableCell key={key} align={align}>
                              <TableSortLabel
                                active={posSortBy === key}
                                direction={posSortBy === key ? posSortDir : key === "equipoNombre" ? "asc" : "desc"}
                                onClick={() => handlePosSort(key)}
                              >
                                {label}
                              </TableSortLabel>
                            </TableCell>
                          ))}
                          {(isSeniorVetBronce || isSeniorOro) && <TableCell align="center" />}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {list.map((r, idx) => {
                          const isTalleres = r.equipoId === 1 || r.equipoId === 2;
                          const isCampeon = Boolean(torneo?.campeonId && r.equipoId === torneo.campeonId);
                          const isSubcampeon = Boolean(subcampeonId && r.equipoId === subcampeonId && !isCampeon);
                          const isPosAscenso = isSeniorVetBronce && (isCampeon || isSubcampeon);
                          const isPosDescenso = isSeniorOro && list.length >= 2 && idx >= list.length - 2;
                          return (
                            <TableRow
                              key={`${r.clubId}-${r.equipoId}`}
                              hover
                              sx={{
                                bgcolor: isTalleres
                                  ? "rgba(30, 86, 153, 0.16)"
                                  : isPosAscenso
                                    ? "rgba(46, 125, 50, 0.12)"
                                    : isPosDescenso
                                      ? "rgba(211, 47, 47, 0.12)"
                                      : undefined,
                              }}
                            >
                              <TableCell>{idx + 1}</TableCell>
                              <TableCell sx={{ fontWeight: isTalleres ? 800 : 600 }}>
                                {r.equipoNombre || r.clubNombre}
                              </TableCell>
                              <TableCell align="right" sx={{ fontWeight: 800, color: "primary.main" }}>
                                {r.pt}
                              </TableCell>
                              <TableCell align="right">{r.pj}</TableCell>
                              <TableCell align="right">{r.g}</TableCell>
                              <TableCell align="right">{r.e}</TableCell>
                              <TableCell align="right">{r.p}</TableCell>
                              <TableCell align="right">{r.gf}</TableCell>
                              <TableCell align="right">{r.gc}</TableCell>
                              <TableCell
                                align="right"
                                sx={{
                                  fontWeight: 600,
                                  color: r.dif > 0 ? "success.main" : r.dif < 0 ? "error.main" : "text.secondary",
                                }}
                              >
                                {r.dif > 0 ? `+${r.dif}` : r.dif}
                              </TableCell>
                              {(isSeniorVetBronce || isSeniorOro) && (
                                <TableCell align="center">
                                  {isSeniorVetBronce && isCampeon ? (
                                    <Chip label="Campeón · Ascenso" size="small" color="success" />
                                  ) : isSeniorVetBronce && isSubcampeon ? (
                                    <Chip label="Subcampeón · Ascenso" size="small" color="success" variant="outlined" />
                                  ) : isPosDescenso ? (
                                    <Chip label="Descenso" size="small" color="error" />
                                  ) : null}
                                </TableCell>
                              )}
                            </TableRow>
                          );
                        })}
                        {list.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={isSeniorVetBronce || isSeniorOro ? 11 : 10} align="center">
                              Sin equipos en este torneo
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              );
            })}
          </Stack>
        );
      })()}

      {effectiveTab === 1 && (
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 1.5 }, borderRadius: 2.5 }}>
            <Stack spacing={1.25}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }} justifyContent="space-between">
                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 170 } }}>
                  <InputLabel>Fecha</InputLabel>
                  <Select
                    label="Fecha"
                    value={fechaNro}
                    onChange={(e) => {
                      setFechaNro(e.target.value);
                    }}
                  >
                    <MenuItem value="all">Todas las fechas</MenuItem>
                    {(torneo?.fechas || []).map((f) => (
                      <MenuItem key={f} value={String(f)}>
                        {formatFechaLabel(f, torneo?.cantFecha, torneo?.fase, false)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Stack direction="row" spacing={1} alignItems="center" justifyContent={{ xs: "space-between", sm: "flex-end" }}>
                  <Button
                    size="small"
                    variant={soloTalleres ? "contained" : "outlined"}
                    color="primary"
                    onClick={() => setSoloTalleres((v) => !v)}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    Solo Talleres
                  </Button>

                  {canWrite && (
                    <Button variant="contained" size="small" startIcon={<Plus size={16} />} onClick={openNewPartido}>
                      Nuevo partido
                    </Button>
                  )}
                </Stack>
              </Stack>

              {(torneo?.fechas || []).length > 0 && (
                <Stack
                  direction="row"
                  spacing={0.5}
                  alignItems="center"
                  sx={{ width: "100%", overflowX: "auto", pb: 0.5 }}
                >
                  {(torneo?.fechas || []).map((f) => (
                    <Button
                      key={f}
                      size="small"
                      variant={fechaNro === String(f) ? "contained" : "outlined"}
                      onClick={() => setFechaNro(String(f))}
                      sx={{ minWidth: 38, px: 1, flexShrink: 0 }}
                    >
                      {formatFechaLabel(f, torneo?.cantFecha, torneo?.fase, true)}
                    </Button>
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>

          {(() => {
            const visiblePartidos = soloTalleres
              ? partidos.filter(
                (p) =>
                  p.equipoLocalId === 1 ||
                  p.equipoLocalId === 2 ||
                  p.equipoVisitanteId === 1 ||
                  p.equipoVisitanteId === 2
              )
              : partidos;
            const byJornada = new Map();
            for (const p of visiblePartidos) {
              const key = p.fechaNro;
              if (!byJornada.has(key)) byJornada.set(key, []);
              byJornada.get(key).push(p);
            }
            const jornadas = Array.from(byJornada.entries());

            if (jornadas.length === 0) {
              return (
                <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                  <Typography color="text.secondary">Sin partidos cargados</Typography>
                </Paper>
              );
            }

            return (
              <Stack spacing={3}>
                {jornadas.map(([fNro, list]) => (
                  <Stack key={fNro} spacing={1.5}>
                    <Box
                      sx={{
                        py: 1,
                        px: 2,
                        borderRadius: 2,
                        background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
                        color: "#fff",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight={900} letterSpacing={1} sx={{ textTransform: "uppercase" }}>
                        {formatFechaLabel(fNro, torneo?.cantFecha, torneo?.fase, false)}
                      </Typography>
                    </Box>

                    <Grid container spacing={1.5}>
                      {list.map((p) => {
                        const editable = canWrite && p.cerrado !== 1;
                        const isPlayoffTie =
                          isPlayoffMatch(p.fechaNro, torneo?.cantFecha, torneo?.fase) &&
                          p.golesLocal === p.golesVisitante;
                        const hasPenalties = p.penalesLocal > 0 || p.penalesVisitante > 0;
                        const canShowPenales = isPlayoffTie || hasPenalties;
                        const showPenaltyRow = canShowPenales && Boolean(expandedPenales[p.id]);
                        const [datePart = "", timePart = ""] = String(p.fecha || "").split(" ");
                        const isTalleresMatch =
                          p.equipoLocalId === 1 ||
                          p.equipoLocalId === 2 ||
                          p.equipoVisitanteId === 1 ||
                          p.equipoVisitanteId === 2;

                        const isPlayoffRound = isPlayoffMatch(fNro, torneo?.cantFecha, torneo?.fase);
                        const cardCols =
                          isPlayoffRound || soloTalleres
                            ? list.length === 1
                              ? { xs: 12 }
                              : list.length === 2
                                ? { xs: 12, md: 6 }
                                : list.length === 3
                                  ? { xs: 12, md: 4 }
                                  : { xs: 12, sm: 6, md: 4, lg: 3 }
                            : { xs: 12, sm: 6, md: 4, lg: 3 };

                        return (
                          <Grid size={cardCols} key={p.id}>
                            <Paper
                              variant="outlined"
                              sx={{
                                height: "100%",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                borderRadius: 3,
                                overflow: "hidden",
                                borderColor: isTalleresMatch ? "primary.main" : "divider",
                                transition: "box-shadow 0.15s",
                                "&:hover": { boxShadow: 3 },
                              }}
                            >
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{ px: 2, py: 1, borderBottom: "1px solid", borderColor: "divider", bgcolor: "action.hover" }}
                              >
                                {editable ? (
                                  <DateTimePickerField
                                    value={p.fecha}
                                    onChange={(next) => {
                                      if (next && next !== p.fecha) {
                                        handleQuickUpdatePartido(p, { fecha: next });
                                      }
                                    }}
                                  />
                                ) : (
                                  <>
                                    <Chip label={datePart || "-"} size="small" variant="outlined" sx={{ fontWeight: 700, height: 22 }} />
                                    <Chip label={timePart ? timePart.slice(0, 5) : "-"} size="small" variant="outlined" sx={{ fontWeight: 700, height: 22 }} />
                                  </>
                                )}
                              </Stack>

                              <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                spacing={1}
                                sx={{ px: 2, py: 2, flex: 1 }}
                              >
                                <Stack alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                                  <Avatar
                                    variant="square"
                                    src={
                                      p.equipoLocalId === 1
                                        ? "/escudo.png"
                                        : p.localEscudo
                                          ? apiUrl(`escudos/${p.localEscudo}`)
                                          : undefined
                                    }
                                    alt={p.equipoLocalNombre}
                                    sx={{ width: 54, height: 54, bgcolor: "transparent" }}
                                    imgProps={{ style: { objectFit: "contain" } }}
                                  >
                                    {p.equipoLocalNombre?.[0]}
                                  </Avatar>
                                  <Typography
                                    variant="caption"
                                    fontWeight={p.equipoLocalId === 1 || p.equipoLocalId === 2 ? 800 : 600}
                                    textAlign="center"
                                    sx={{ lineHeight: 1.2 }}
                                  >
                                    {p.equipoLocalNombre}
                                  </Typography>
                                </Stack>

                                <Stack
                                  alignItems="center"
                                  justifyContent="center"
                                  spacing={0.5}
                                  sx={{
                                    px: 2,
                                    py: 1.25,
                                    borderRadius: 2.5,
                                    background: "linear-gradient(180deg, rgba(30,86,153,0.12) 0%, rgba(217,39,54,0.08) 100%)",
                                    border: "1px solid",
                                    borderColor: "divider",
                                    minWidth: 110,
                                  }}
                                >
                                  <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
                                    {editable ? (
                                      <>
                                        <TextField
                                          size="small"
                                          type="text"
                                          inputProps={{
                                            inputMode: "numeric",
                                            pattern: "[0-9]*",
                                            style: { textAlign: "center", width: 28, padding: "2px 4px", fontWeight: 900, fontSize: "1.1rem" },
                                          }}
                                          defaultValue={p.golesLocal}
                                          onBlur={(e) => {
                                            const v = parseInt(e.target.value, 10);
                                            if (!Number.isNaN(v) && v >= 0 && v !== p.golesLocal) {
                                              handleQuickUpdatePartido(p, { golesLocal: v });
                                            }
                                          }}
                                        />
                                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                          vs
                                        </Typography>
                                        <TextField
                                          size="small"
                                          type="text"
                                          inputProps={{
                                            inputMode: "numeric",
                                            pattern: "[0-9]*",
                                            style: { textAlign: "center", width: 28, padding: "2px 4px", fontWeight: 900, fontSize: "1.1rem" },
                                          }}
                                          defaultValue={p.golesVisitante}
                                          onBlur={(e) => {
                                            const v = parseInt(e.target.value, 10);
                                            if (!Number.isNaN(v) && v >= 0 && v !== p.golesVisitante) {
                                              handleQuickUpdatePartido(p, { golesVisitante: v });
                                            }
                                          }}
                                        />
                                      </>
                                    ) : (
                                      <Typography variant="h5" fontWeight={900} sx={{ letterSpacing: 1 }}>
                                        {p.golesLocal} <Box component="span" sx={{ fontSize: "0.8rem", color: "text.secondary", fontWeight: 600 }}>vs</Box> {p.golesVisitante}
                                      </Typography>
                                    )}
                                  </Stack>

                                  {canShowPenales && (
                                    <Button
                                      size="small"
                                      onClick={() =>
                                        setExpandedPenales((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                                      }
                                      endIcon={showPenaltyRow ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                      sx={{ fontSize: "0.68rem", py: 0, minHeight: 20, textTransform: "none" }}
                                    >
                                      Penales
                                    </Button>
                                  )}

                                  {showPenaltyRow && (
                                    <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                                      {editable ? (
                                        <>
                                          <TextField
                                            size="small"
                                            type="text"
                                            inputProps={{
                                              inputMode: "numeric",
                                              pattern: "[0-9]*",
                                              style: { textAlign: "center", width: 24, padding: "1px 3px", fontSize: "0.8rem", fontWeight: 700 },
                                            }}
                                            defaultValue={p.penalesLocal ?? 0}
                                            onBlur={(e) => {
                                              const v = parseInt(e.target.value, 10);
                                              if (!Number.isNaN(v) && v >= 0 && v !== (p.penalesLocal ?? 0)) {
                                                handleQuickUpdatePartido(p, { penalesLocal: v });
                                              }
                                            }}
                                          />
                                          <Typography variant="caption" fontWeight={700}>-</Typography>
                                          <TextField
                                            size="small"
                                            type="text"
                                            inputProps={{
                                              inputMode: "numeric",
                                              pattern: "[0-9]*",
                                              style: { textAlign: "center", width: 24, padding: "1px 3px", fontSize: "0.8rem", fontWeight: 700 },
                                            }}
                                            defaultValue={p.penalesVisitante ?? 0}
                                            onBlur={(e) => {
                                              const v = parseInt(e.target.value, 10);
                                              if (!Number.isNaN(v) && v >= 0 && v !== (p.penalesVisitante ?? 0)) {
                                                handleQuickUpdatePartido(p, { penalesVisitante: v });
                                              }
                                            }}
                                          />
                                        </>
                                      ) : (
                                        <Typography variant="caption" fontWeight={800} color="primary.main">
                                          ({p.penalesLocal} - {p.penalesVisitante})
                                        </Typography>
                                      )}
                                    </Stack>
                                  )}
                                </Stack>

                                <Stack alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                                  <Avatar
                                    variant="square"
                                    src={
                                      p.equipoVisitanteId === 1
                                        ? "/escudo.png"
                                        : p.visitanteEscudo
                                          ? apiUrl(`escudos/${p.visitanteEscudo}`)
                                          : undefined
                                    }
                                    alt={p.equipoVisitanteNombre}
                                    sx={{ width: 54, height: 54, bgcolor: "transparent" }}
                                    imgProps={{ style: { objectFit: "contain" } }}
                                  >
                                    {p.equipoVisitanteNombre?.[0]}
                                  </Avatar>
                                  <Typography
                                    variant="caption"
                                    fontWeight={p.equipoVisitanteId === 1 || p.equipoVisitanteId === 2 ? 800 : 600}
                                    textAlign="center"
                                    sx={{ lineHeight: 1.2 }}
                                  >
                                    {p.equipoVisitanteNombre}
                                  </Typography>
                                </Stack>
                              </Stack>

                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                sx={{ px: 2, py: 1, borderTop: "1px solid", borderColor: "divider" }}
                              >
                                {p.localDireccion ? (
                                  <Tooltip title="Abrir ubicación en Google Maps">
                                    <Chip
                                      icon={<MapPin size={13} />}
                                      label={p.equipoLocalNombre}
                                      size="small"
                                      color="primary"
                                      variant="outlined"
                                      clickable
                                      component="a"
                                      href={
                                        p.localDireccion.startsWith("http")
                                          ? p.localDireccion
                                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.localDireccion)}`
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      sx={{ maxWidth: "65%", fontSize: "0.75rem" }}
                                    />
                                  </Tooltip>
                                ) : (
                                  <Chip
                                    icon={<MapPin size={13} />}
                                    label={p.equipoLocalNombre}
                                    size="small"
                                    variant="outlined"
                                    sx={{ maxWidth: "65%", fontSize: "0.75rem" }}
                                  />
                                )}
                                {isAuthenticated && (
                                  <Stack direction="row" spacing={0.25}>
                                    {isAdmin && isTalleresMatch && (
                                      <Tooltip title="Ficha de partido (Planilla)">
                                        <IconButton
                                          size="small"
                                          color="primary"
                                          component={RouterLink}
                                          to={`/partidos/${p.id}`}
                                        >
                                          <ClipboardList size={16} />
                                        </IconButton>
                                      </Tooltip>
                                    )}
                                    {canWrite && (
                                      <>
                                        <Tooltip title={p.cerrado === 1 ? "Reabrir partido" : "Cerrar partido"}>
                                          <IconButton
                                            size="small"
                                            color={p.cerrado === 1 ? "warning" : "success"}
                                            onClick={() => handleToggleCerrar(p)}
                                          >
                                            {p.cerrado === 1 ? <LockOpen size={16} /> : <CheckCircle size={16} />}
                                          </IconButton>
                                        </Tooltip>
                                        {p.cerrado !== 1 && (
                                          <Tooltip title="Editar">
                                            <IconButton size="small" onClick={() => openEditPartido(p)}>
                                              <Pencil size={16} />
                                            </IconButton>
                                          </Tooltip>
                                        )}
                                        <Tooltip title="Eliminar">
                                          <IconButton size="small" color="error" onClick={() => handleDeletePartido(p)}>
                                            <Trash2 size={16} />
                                          </IconButton>
                                        </Tooltip>
                                      </>
                                    )}
                                  </Stack>
                                )}
                              </Stack>
                            </Paper>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Stack>
                ))}
              </Stack>
            );
          })()}
        </Stack>
      )}

      {effectiveTab === 2 && isAuthenticated && (
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={0.75}
            alignItems="center"
            sx={{ overflowX: "auto", flexWrap: { xs: "nowrap", sm: "wrap" }, pb: 0.5 }}
          >
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ whiteSpace: "nowrap", mr: 0.5 }}>
              Ordenar por:
            </Typography>
            {[
              ["jugador", "Jugador"],
              ["pj", "PJ"],
              ["gol", "Goles"],
              ["amarilla", "Am."],
              ["azul", "Az."],
              ["falta", "Faltas"],
              ["suspendido", "Susp."],
            ].map(([col, label]) => (
              <Chip
                key={col}
                size="small"
                label={plSortBy === col ? `${label} ${plSortDir === "asc" ? "↑" : "↓"}` : label}
                color={plSortBy === col ? "primary" : "default"}
                variant={plSortBy === col ? "filled" : "outlined"}
                onClick={() => handlePlSort(col)}
                sx={{ fontWeight: 700, flexShrink: 0 }}
              />
            ))}
          </Stack>

          <Grid container spacing={1.5}>
            {sortedPl.map((r) => {
              const badges = getSancionBadges(r, torneo);
              const initials = `${(r.apellido || "")[0] || ""}${(r.nombre || "")[0] || ""}`.toUpperCase();
              return (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }} key={r.personaId}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      height: "100%",
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.25,
                      transition: "box-shadow 0.15s, border-color 0.15s",
                      "&:hover": { boxShadow: 3, borderColor: "primary.main" },
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        src={r.tieneFoto ? apiUrl(`personas/${r.personaId}/foto`) : undefined}
                        alt={`${r.apellido}, ${r.nombre}`}
                        sx={{
                          width: 48,
                          height: 48,
                          bgcolor: "primary.main",
                          fontWeight: 800,
                          fontSize: "0.95rem",
                        }}
                      >
                        {initials}
                      </Avatar>
                      <Box minWidth={0} flex={1}>
                        <Typography variant="subtitle2" fontWeight={800} noWrap>
                          {r.apellido}, {r.nombre}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {r.pj} PJ · {r.gol} {r.gol === 1 ? "gol" : "goles"}
                        </Typography>
                      </Box>
                      <Tooltip title="Ver historial completo">
                        <IconButton size="small" color="primary" onClick={() => setHistPersonaId(r.personaId)}>
                          <History size={17} />
                        </IconButton>
                      </Tooltip>
                    </Stack>

                    {badges.length > 0 && (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {badges.map((b, bi) => (
                          <Chip
                            key={bi}
                            label={b.label}
                            size="small"
                            color={b.color}
                            variant={b.variant}
                            sx={{ height: 22, fontSize: "0.7rem", fontWeight: 700 }}
                          />
                        ))}
                      </Stack>
                    )}

                    <Box
                      sx={{
                        mt: "auto",
                        display: "grid",
                        gridTemplateColumns: "repeat(6, 1fr)",
                        gap: 0.5,
                        textAlign: "center",
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                      }}
                    >
                      {[
                        ["PJ", r.pj],
                        ["GOL", r.gol],
                        ["AM", r.amarilla],
                        ["AZ", r.azul],
                        ["FAL", r.falta],
                        ["SUSP", r.suspendido],
                      ].map(([lbl, val]) => (
                        <Box key={lbl}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem", fontWeight: 700, display: "block" }}>
                            {lbl}
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight={800}
                            color={
                              lbl === "AM" && Number(val) > 0 && Number(val) % 4 === 0
                                ? "error.main"
                                : lbl === "AZ" && Number(val) > 0
                                  ? "info.main"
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
              );
            })}
            {sortedPl.length === 0 && (
              <Grid size={{ xs: 12 }}>
                <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                  <Typography color="text.secondary">Sin estadísticas de plantel</Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </Stack>
      )}

      <JugadorHistorialDialog
        open={Boolean(histPersonaId)}
        personaId={histPersonaId}
        onClose={() => setHistPersonaId(null)}
      />

      <Dialog open={partidoOpen} onClose={() => setPartidoOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSavePartido}>
          <DialogTitle>{editingPartidoId ? "Editar partido" : "Nuevo partido"}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Fecha Nro"
                  type="number"
                  value={partidoForm.fechaNro}
                  onChange={(e) => setPartidoForm({ ...partidoForm, fechaNro: Number(e.target.value) })}
                  helperText={formatFechaLabel(partidoForm.fechaNro, torneo?.cantFecha, torneo?.fase, false)}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  label="Día y Hora (YYYY-MM-DD HH:mm)"
                  value={partidoForm.fecha}
                  onChange={(e) => setPartidoForm({ ...partidoForm, fecha: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    PlayOff:
                  </Typography>
                  {[
                    [17, "16vos (17)"],
                    [18, "Octavos (18)"],
                    [19, "Cuartos (19)"],
                    [20, "Semis (20)"],
                    [21, "Final (21)"],
                    [22, "3° y 4° Puesto (22)"],
                  ].map(([nro, label]) => (
                    <Chip
                      key={nro}
                      size="small"
                      label={label}
                      color={Number(partidoForm.fechaNro) === nro ? "primary" : "default"}
                      variant={Number(partidoForm.fechaNro) === nro ? "filled" : "outlined"}
                      onClick={() => setPartidoForm({ ...partidoForm, fechaNro: nro })}
                      sx={{ fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Equipo Local</InputLabel>
                  <Select
                    label="Equipo Local"
                    value={partidoForm.equipoLocalId}
                    onChange={(e) => setPartidoForm({ ...partidoForm, equipoLocalId: e.target.value })}
                  >
                    {posiciones.map((eq) => (
                      <MenuItem key={eq.equipoId} value={eq.equipoId}>
                        {eq.equipoNombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <TextField
                  label="Goles Local"
                  type="number"
                  value={partidoForm.golesLocal}
                  onChange={(e) => setPartidoForm({ ...partidoForm, golesLocal: Number(e.target.value) })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 8 }}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Equipo Visitante</InputLabel>
                  <Select
                    label="Equipo Visitante"
                    value={partidoForm.equipoVisitanteId}
                    onChange={(e) => setPartidoForm({ ...partidoForm, equipoVisitanteId: e.target.value })}
                  >
                    {posiciones.map((eq) => (
                      <MenuItem key={eq.equipoId} value={eq.equipoId}>
                        {eq.equipoNombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <TextField
                  label="Goles Visit."
                  type="number"
                  value={partidoForm.golesVisitante}
                  onChange={(e) =>
                    setPartidoForm({ ...partidoForm, golesVisitante: Number(e.target.value) })
                  }
                  fullWidth
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setPartidoOpen(false)} color="inherit">
              Cancelar
            </Button>
            <Button type="submit" variant="contained">
              Guardar
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
};
