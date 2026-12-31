import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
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
  DialogTitle,
  Divider,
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
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { BarChart3, Briefcase, Calendar, FileDown, ListOrdered, Pencil, Plus, RotateCcw, SlidersHorizontal, Trash2, Trophy, Users } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatFechaLabel } from "../../utils/playoffLabels";
import { CuerpoTecnicoDialog } from "./CuerpoTecnicoDialog";
import { JugadorHistorialDialog } from "./JugadorHistorialDialog";

const EMPTY_FORM = {
  nombre: "",
  fecha: String(new Date().getFullYear()),
  tipoCategoriaId: "",
  campeonId: 0,
  campeon1Id: 0,
  campeon2Id: 0,
  dtId: 0,
  dtBId: 0,
  cantFecha: 14,
  estado: 0,
  tipo: 0,
  copa: 0,
  fase: 0,
  zona: 0,
  equipoCant: 0,
};

function formatAgendaFecha(fechaNro, cantFecha, fase) {
  const n = Number(fechaNro);
  if (!n) return "-";
  return formatFechaLabel(n, cantFecha, fase, false);
}

const FILTERS_STORAGE_KEY = "atsc_torneos_filters";

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const TorneosPage = () => {
  const saved = loadSavedFilters();
  const { isAdmin, isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [agenda, setAgenda] = useState([]);
  const [canchaOverrides, setCanchaOverrides] = useState({});
  const [tiposCat, setTiposCat] = useState([]);
  const [tab, setTab] = useState(saved.tab ?? 0);
  const [soloCopas, setSoloCopas] = useState(saved.soloCopas ?? "all");
  const [campeonesFiltro, setCampeonesFiltro] = useState([]);
  const [mostrarTodosEscudos, setMostrarTodosEscudos] = useState(false);

  const [search, setSearch] = useState(saved.search ?? "");
  const [tipoFiltro, setTipoFiltro] = useState(() => {
    const v = saved.tipoFiltro;
    if (Array.isArray(v)) return v.map(String);
    if (v && v !== "all") return [String(v)];
    return [];
  });
  const [fechaFiltro, setFechaFiltro] = useState(saved.fechaFiltro ?? "");
  const [estadoFiltro, setEstadoFiltro] = useState(saved.estadoFiltro ?? "0");
  const [talleresEquipoFiltro, setTalleresEquipoFiltro] = useState(saved.talleresEquipoFiltro ?? "all");
  const [plantelGlobal, setPlantelGlobal] = useState([]);
  const [histPersonaId, setHistPersonaId] = useState(null);
  const [plSortBy, setPlSortBy] = useState("pj");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [plSortDir, setPlSortDir] = useState("desc");
  const [jugadorSearch, setJugadorSearch] = useState("");
  const [jugadorEstado, setJugadorEstado] = useState("0");
  const [ctList, setCtList] = useState([]);
  const [ctPersonaId, setCtPersonaId] = useState(null);
  const [ctSortBy, setCtSortBy] = useState("titulos");
  const [ctSortDir, setCtSortDir] = useState("desc");
  const [ctSearch, setCtSearch] = useState("");
  const [ctEstado, setCtEstado] = useState("all");
  const [allPersonas, setAllPersonas] = useState([]);
  const [page, setPage] = useState(saved.page ?? 0);
  const [rowsPerPage, setRowsPerPage] = useState(saved.rowsPerPage ?? 10);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [allEquipos, setAllEquipos] = useState([]);
  const [torneoClubes, setTorneoClubes] = useState([]);
  const [equipoSel, setEquipoSel] = useState(null);
  const [zonaClub, setZonaClub] = useState("I");

  const loadTorneos = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/torneos", {
        params: {
          search: search || undefined,
          tipoCategoriaId: tipoFiltro.length > 0 ? tipoFiltro.join(",") : undefined,
          fecha: fechaFiltro || undefined,
          estado: tab === 0 ? estadoFiltro : "2",
        },
      });
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando torneos");
    }
  }, [search, tipoFiltro, fechaFiltro, estadoFiltro, tab]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify({
          tab,
          soloCopas,
          search,
          tipoFiltro,
          fechaFiltro,
          estadoFiltro,
          talleresEquipoFiltro,
          page,
          rowsPerPage,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [tab, soloCopas, search, tipoFiltro, fechaFiltro, estadoFiltro, talleresEquipoFiltro, page, rowsPerPage]);

  useEffect(() => {
    if (tab !== 3) return;
    apiClient
      .get("/torneos/plantel-global", {
        params: {
          fecha: fechaFiltro || undefined,
          tipoCategoriaId: tipoFiltro.length > 0 ? tipoFiltro.join(",") : undefined,
          estado: jugadorEstado,
        },
      })
      .then(({ data }) => setPlantelGlobal(Array.isArray(data) ? data : []))
      .catch(() => setPlantelGlobal([]));
  }, [tab, fechaFiltro, tipoFiltro, jugadorEstado]);

  useEffect(() => {
    if (tab !== 4) return;
    apiClient
      .get("/torneos/cuerpo-tecnico", {
        params: {
          fecha: fechaFiltro || undefined,
          tipoCategoriaId: tipoFiltro.length > 0 ? tipoFiltro.join(",") : undefined,
          estado: ctEstado,
        },
      })
      .then(({ data }) => setCtList(Array.isArray(data) ? data : []))
      .catch(() => setCtList([]));
  }, [tab, fechaFiltro, tipoFiltro, ctEstado]);

  useEffect(() => {
    apiClient.get("/catalogos/tipos-categoria").then(({ data }) => setTiposCat(data)).catch(() => { });
    apiClient
      .get("/tools/agenda")
      .then(({ data }) => setAgenda(Array.isArray(data?.partidos) ? data.partidos : Array.isArray(data) ? data : []))
      .catch(() => { });
  }, []);

  const filteredAgenda = agenda.filter((m) => {
    if (tipoFiltro.length > 0 && !tipoFiltro.includes(String(m.tipoCategoriaId))) {
      return false;
    }
    if (talleresEquipoFiltro === "1") {
      return m.equipoLocalId === 1 || m.equipoVisitanteId === 1;
    }
    if (talleresEquipoFiltro === "2") {
      return m.equipoLocalId === 2 || m.equipoVisitanteId === 2;
    }
    return true;
  });

  const exportAgendaPdf = () => {
    const win = window.open("", "_blank", "width=960,height=740");
    if (!win) return;

    const groups = new Map();
    for (const m of filteredAgenda) {
      const raw = String(m.fecha || m.fechaHora || "").trim();
      const [datePart = "Sin fecha", timePart = "-"] = raw.split(" ");
      if (!groups.has(datePart)) groups.set(datePart, []);
      groups.get(datePart).push({ ...m, timePart: timePart.slice(0, 5) || "-" });
    }

    const formatDayBanner = (isoDate) => {
      const parts = isoDate.split("-");
      if (parts.length !== 3) return isoDate.toUpperCase();
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (Number.isNaN(d.getTime())) return isoDate.toUpperCase();
      return d
        .toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })
        .toUpperCase();
    };

    const sectionsHtml = Array.from(groups.entries())
      .map(([datePart, list]) => {
        const rows = list
          .map((m) => {
            const sede =
              canchaOverrides[m.id] ??
              (m.cancha || m.sede || m.equipoLocalNombre || m.local || "-");
            const local = m.equipoLocalNombre || m.local || "-";
            const visit = m.equipoVisitanteNombre || m.visitante || "-";
            const localBold = m.equipoLocalId === 1 || m.equipoLocalId === 2;
            const visitBold = m.equipoVisitanteId === 1 || m.equipoVisitanteId === 2;
            return `
              <tr>
                <td class="hora">${m.timePart}</td>
                <td class="cat">${m.tipoCategoriaNombre || m.categoria || "-"}</td>
                <td class="fecha">${formatAgendaFecha(m.fechaNro, m.cantFecha, m.fase).toUpperCase()}</td>
                <td class="partido">
                  <span class="${localBold ? "talleres" : ""}">${local}</span>
                  <span class="vs">vs</span>
                  <span class="${visitBold ? "talleres" : ""}">${visit}</span>
                </td>
                <td class="lugar">${sede}</td>
              </tr>`;
          })
          .join("");

        return `
          <div class="day-block">
            <div class="day-banner">${formatDayBanner(datePart)}</div>
            <table>
              <thead>
                <tr>
                  <th style="width:72px">HORA</th>
                  <th style="width:150px">CATEGORÍA</th>
                  <th style="width:165px">FECHA</th>
                  <th>PARTIDO</th>
                  <th style="width:170px">LUGAR</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`;
      })
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Horarios Partidos — Andes Talleres</title>
          <style>
            * { box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 24px; color: #111827; background: #fff; }
            .header {
              display: flex; align-items: center; justify-content: space-between;
              padding: 16px 24px; border-radius: 14px;
              background: linear-gradient(135deg, #1E5699 0%, #163e70 55%, #D92736 100%);
              color: #fff; margin-bottom: 22px;
              box-shadow: 0 6px 18px rgba(30, 86, 153, 0.22);
            }
            .header img { width: 58px; height: 58px; object-fit: contain; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.25)); }
            .header-center { text-align: center; }
            .header-center h1 { margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1.5px; }
            .header-center p { margin: 4px 0 0; font-size: 12px; letter-spacing: 1px; opacity: 0.9; text-transform: uppercase; }
            .day-block { margin-bottom: 18px; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; break-inside: avoid; }
            .day-banner {
              background: #f1f5f9; color: #1E5699; font-weight: 800; font-size: 13px;
              letter-spacing: 0.8px; text-align: center; padding: 8px 12px;
              border-bottom: 2px solid #D92736;
            }
            table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
            th { background: #f8fafc; color: #475569; font-size: 11px; font-weight: 800; letter-spacing: 0.5px; text-align: left; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
            td { padding: 9px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            tr:last-child td { border-bottom: none; }
            tr:nth-child(even) td { background: #fafbfc; }
            .hora { font-weight: 800; color: #1E5699; font-size: 13px; }
            .cat { font-weight: 700; color: #0f172a; }
            .fecha { font-weight: 600; color: #475569; font-size: 11.5px; }
            .partido { font-weight: 600; }
            .talleres { font-weight: 800; color: #1E5699; }
            .vs { color: #D92736; font-weight: 800; margin: 0 6px; font-size: 11px; text-transform: uppercase; }
            .lugar { font-weight: 600; color: #334155; }
            @media print {
              body { margin: 10px; }
              .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .day-banner { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${window.location.origin}/escudo.png" alt="ATSC" />
            <div class="header-center">
              <h1>HORARIOS PARTIDOS</h1>
              <p>Andes Talleres Sport Club · Futsal</p>
            </div>
            <img src="${window.location.origin}/escudo.png" alt="ATSC" />
          </div>
          ${sectionsHtml || '<p style="text-align:center;color:#64748b">Sin partidos programados</p>'}
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  useEffect(() => {
    loadTorneos();
  }, [loadTorneos]);

  const loadAllPersonas = useCallback(async () => {
    if (allPersonas.length > 0) return;
    try {
      const { data: first } = await apiClient.get("/personas", {
        params: { page: 1, limit: 100, estado: "all", tipoPersonaId: 4 },
      });
      const firstItems = Array.isArray(first?.items) ? first.items : [];
      const total = Number(first?.total || firstItems.length);
      const totalPages = Math.ceil(total / 100);
      if (totalPages <= 1) {
        setAllPersonas(firstItems);
        return;
      }
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          apiClient
            .get("/personas", { params: { page: i + 2, limit: 100, estado: "all", tipoPersonaId: 4 } })
            .then(({ data }) => (Array.isArray(data?.items) ? data.items : []))
        )
      );
      setAllPersonas([...firstItems, ...rest.flat()]);
    } catch {
      // ignore error loading personas for DT selector
    }
  }, [allPersonas.length]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setTorneoClubes([]);
    setDialogOpen(true);
    loadAllPersonas();
  };

  const openEdit = async (t) => {
    setEditingId(t.id);
    setForm({
      nombre: t.nombre,
      fecha: t.fecha,
      tipoCategoriaId: t.tipoCategoriaId || "",
      campeonId: t.campeonId || 0,
      campeon1Id: t.campeon1Id || 0,
      campeon2Id: t.campeon2Id || 0,
      dtId: t.dtId || 0,
      dtBId: t.dtBId || 0,
      cantFecha: t.cantFecha ?? 0,
      estado: t.estado ?? 0,
      tipo: t.tipo ?? 0,
      copa: t.copa ?? 0,
      fase: t.fase ?? 0,
      zona: t.zona ?? 0,
      equipoCant: t.equipoCant ?? 0,
    });
    setEquipoSel(null);
    setZonaClub("I");
    setDialogOpen(true);
    loadAllPersonas();
    try {
      const [{ data: det }, eqRes] = await Promise.all([
        apiClient.get(`/torneos/${t.id}`),
        allEquipos.length === 0 ? apiClient.get("/equipos") : Promise.resolve({ data: allEquipos }),
      ]);
      setTorneoClubes(det?.posiciones || []);
      if (allEquipos.length === 0) setAllEquipos(eqRes.data || []);
    } catch {
      setTorneoClubes([]);
    }
  };

  const handleAddClub = async () => {
    if (!editingId || !equipoSel) return;
    try {
      await apiClient.post(`/torneos/${editingId}/clubes`, {
        clubId: equipoSel.ClubId || equipoSel.clubId,
        equipoId: equipoSel.EquipoId || equipoSel.id,
        zona: zonaClub || "I",
      });
      const { data: det } = await apiClient.get(`/torneos/${editingId}`);
      setTorneoClubes(det?.posiciones || []);
      setEquipoSel(null);
    } catch (err) {
      setError(err.response?.data?.error || "Error agregando equipo al torneo");
    }
  };

  const handleRemoveClub = async (clubId, equipoId) => {
    if (!editingId) return;
    try {
      await apiClient.delete(`/torneos/${editingId}/clubes/${clubId}/${equipoId}`);
      setTorneoClubes((prev) =>
        prev.filter((c) => !(c.clubId === clubId && c.equipoId === equipoId))
      );
    } catch (err) {
      setError(err.response?.data?.error || "Error quitando equipo del torneo");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await apiClient.put(`/torneos/${editingId}`, form);
      } else {
        await apiClient.post("/torneos", form);
      }
      setDialogOpen(false);
      await loadTorneos();
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando torneo");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`¿Eliminar el torneo "${t.nombre} (${t.fecha})"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/torneos/${t.id}`);
      await loadTorneos();
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando torneo");
    }
  };

  const palmaresBase = items.filter((t) => {
    if (!t.campeonNombre && !t.campeon1Nombre && !t.campeon2Nombre) return false;
    if (soloCopas === "copa") return t.copa === 1;
    if (soloCopas === "nacional") return t.tipo === 1 && t.copa !== 1;
    if (soloCopas === "anual") return /anual/i.test(t.nombre || "");
    if (soloCopas === "local") return t.copa !== 1 && t.tipo !== 1 && !/anual/i.test(t.nombre || "");
    return true;
  });
  const categoriasTorneo = tiposCat
    .filter((tc) => !/arquero|escuelita/i.test(tc.nombre || ""))
    .slice()
    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
  const categoriasVisibles =
    tab === 1 || tab === 3 || tab === 4
      ? categoriasTorneo.filter((tc) => !(tc.id >= 1 && tc.id <= 4))
      : categoriasTorneo;

  const rankingMap = new Map();
  for (const t of palmaresBase) {
    const champs = [
      { id: t.campeonId, nombre: t.campeonNombre, escudo: t.campeonEscudo },
      { id: t.campeon1Id, nombre: t.campeon1Nombre, escudo: t.campeon1Escudo },
      { id: t.campeon2Id, nombre: t.campeon2Nombre, escudo: t.campeon2Escudo },
    ].filter((c) => c.nombre);

    for (const c of champs) {
      const key = c.id || c.nombre;
      if (!rankingMap.has(key)) {
        rankingMap.set(key, {
          key,
          id: c.id,
          nombre: c.nombre,
          escudo: c.escudo,
          count: 0,
          locales: 0,
          copas: 0,
          nacionales: 0,
          categorias: {},
        });
      }
      const entry = rankingMap.get(key);
      entry.count += 1;
      if (t.copa === 1) entry.copas += 1;
      else if (t.tipo === 1) entry.nacionales += 1;
      else entry.locales += 1;
      const catName = t.tipoCategoriaNombre || "Sin categoría";
      entry.categorias[catName] = (entry.categorias[catName] || 0) + 1;
    }
  }
  const ranking = Array.from(rankingMap.values()).sort((a, b) => b.count - a.count);
  const selectedRanking = ranking.filter((r) => campeonesFiltro.includes(r.key));
  const showAllGrid = campeonesFiltro.length === 0 || mostrarTodosEscudos;

  const toggleCampeon = (key) => {
    setCampeonesFiltro((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    setPage(0);
  };

  const palmares =
    campeonesFiltro.length > 0
      ? palmaresBase.filter((t) => campeonesFiltro.includes(t.campeonId || t.campeonNombre))
      : palmaresBase;
  const paginatedPalmares = palmares.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const qJugGlobal = jugadorSearch.trim().toLowerCase();
  const filteredPlantel = qJugGlobal
    ? plantelGlobal.filter((p) =>
      `${p.apellido || ""} ${p.nombre || ""}`.toLowerCase().includes(qJugGlobal)
    )
    : plantelGlobal;

  const qCt = ctSearch.trim().toLowerCase();
  const filteredCt = qCt
    ? ctList.filter((d) =>
      `${d.apellido || ""} ${d.nombre || ""}`.toLowerCase().includes(qCt)
    )
    : ctList;

  return (
    <Stack
      spacing={2}
      sx={{
        height: { xs: "calc(100vh - 132px)", sm: "calc(100vh - 136px)" },
        overflow: "hidden",
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <Typography variant="h5" fontWeight={700}>
          Torneos y Campeones
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
          Consultá tabla de posiciones, fixture, resultados y campeones históricos.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ flexShrink: 0 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ px: { xs: 0.5, sm: 2 }, flexShrink: 0 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v);
            setPage(0);
          }}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab icon={<ListOrdered size={16} />} iconPosition="start" label="Torneos" />
          <Tab icon={<Trophy size={16} />} iconPosition="start" label={`Campeones (${ranking.length})`} />
          <Tab icon={<Calendar size={16} />} iconPosition="start" label={`Agenda Talleres (${agenda.length})`} />
          <Tab icon={<Users size={16} />} iconPosition="start" label="Planteles" />
          <Tab icon={<Briefcase size={16} />} iconPosition="start" label="Cuerpo Técnico" />
        </Tabs>
      </Paper>

      <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
        <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant={filtersOpen ? "contained" : "outlined"}
              startIcon={<SlidersHorizontal size={16} />}
              onClick={() => setFiltersOpen((v) => !v)}
            >
              {filtersOpen ? "Ocultar filtros" : "Filtros"}
            </Button>
            {!filtersOpen && (() => {
              const activeChips = [];
              if ((tab === 0 || tab === 1) && search.trim()) {
                activeChips.push({ key: "search", label: `Torneo: ${search.trim()}`, onDelete: () => { setSearch(""); setPage(0); } });
              }
              if (tab === 3 && jugadorSearch.trim()) {
                activeChips.push({ key: "jug", label: `Jugador: ${jugadorSearch.trim()}`, onDelete: () => setJugadorSearch("") });
              }
              if (tab === 4 && ctSearch.trim()) {
                activeChips.push({ key: "dt", label: `DT: ${ctSearch.trim()}`, onDelete: () => setCtSearch("") });
              }
              if (tab !== 2 && fechaFiltro.trim()) {
                activeChips.push({ key: "anio", label: `Año: ${fechaFiltro.trim()}`, onDelete: () => { setFechaFiltro(""); setPage(0); } });
              }
              if (tipoFiltro.length > 0) {
                const catNames = tipoFiltro
                  .map((id) => tiposCat.find((tc) => String(tc.id) === String(id))?.nombre || id)
                  .join(", ");
                activeChips.push({ key: "cat", label: `Cat: ${catNames}`, onDelete: () => { setTipoFiltro([]); setPage(0); } });
              }
              if (tab === 0 && estadoFiltro !== "0") {
                activeChips.push({
                  key: "est",
                  label: estadoFiltro === "2" ? "Estado: Todos" : "Estado: Finalizado",
                  onDelete: () => { setEstadoFiltro("0"); setPage(0); },
                });
              }
              if (tab === 2 && talleresEquipoFiltro !== "all") {
                activeChips.push({
                  key: "eq",
                  label: talleresEquipoFiltro === "1" ? "Talleres A" : "Talleres B",
                  onDelete: () => setTalleresEquipoFiltro("all"),
                });
              }
              if (tab === 3 && jugadorEstado !== "0") {
                activeChips.push({
                  key: "jest",
                  label: jugadorEstado === "1" ? "Inactivos" : "Todos",
                  onDelete: () => setJugadorEstado("0"),
                });
              }
              if (tab === 4 && ctEstado !== "all") {
                activeChips.push({
                  key: "ctest",
                  label: ctEstado === "0" ? "Activos" : "Inactivos",
                  onDelete: () => setCtEstado("all"),
                });
              }
              if (tab === 3) {
                const plLabels = {
                  jugador: "Jugador",
                  pj: "PJ",
                  gol: "Goles",
                  amarilla: "Am.",
                  azul: "Az.",
                  falta: "Faltas",
                  suspendido: "Susp.",
                };
                const isDefaultPl = plSortBy === "pj" && plSortDir === "desc";
                activeChips.push({
                  key: "plsort",
                  label: `Orden: ${plLabels[plSortBy] || plSortBy} ${plSortDir === "asc" ? "↑" : "↓"}`,
                  onClick: () => setPlSortDir((d) => (d === "asc" ? "desc" : "asc")),
                  onDelete: isDefaultPl ? undefined : () => { setPlSortBy("pj"); setPlSortDir("desc"); },
                  color: isDefaultPl ? "default" : "primary",
                });
              }
              if (tab === 4) {
                const ctLabels = {
                  dt: "DT",
                  titulos: "Títulos",
                  efectividad: "Efectividad %",
                  torneos: "Torneos",
                  pj: "PJ",
                  pg: "PG",
                  pp: "PP",
                  gf: "GF",
                  dif: "DIF",
                };
                const isDefaultCt = ctSortBy === "titulos" && ctSortDir === "desc";
                activeChips.push({
                  key: "ctsort",
                  label: `Orden: ${ctLabels[ctSortBy] || ctSortBy} ${ctSortDir === "asc" ? "↑" : "↓"}`,
                  onClick: () => setCtSortDir((d) => (d === "asc" ? "desc" : "asc")),
                  onDelete: isDefaultCt ? undefined : () => { setCtSortBy("titulos"); setCtSortDir("desc"); },
                  color: isDefaultCt ? "default" : "primary",
                });
              }
              return activeChips.map((c) => (
                <Chip
                  key={c.key}
                  size="small"
                  color={c.color || "primary"}
                  variant="outlined"
                  label={c.label}
                  onClick={c.onClick}
                  onDelete={c.onDelete}
                  sx={{ fontWeight: 600 }}
                />
              ));
            })()}
          </Stack>

          {isAdmin && tab === 0 && (
            <Button variant="contained" size="small" startIcon={<Plus size={16} />} onClick={openNew}>
              Nuevo torneo
            </Button>
          )}

          {tab === 3 && (
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`${filteredPlantel.length} ${filteredPlantel.length === 1 ? "jugador" : "jugadores"}`}
              sx={{ fontWeight: 700 }}
            />
          )}

          {tab === 4 && (
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`${filteredCt.length} ${filteredCt.length === 1 ? "técnico" : "técnicos"}`}
              sx={{ fontWeight: 700 }}
            />
          )}
        </Stack>

        <Collapse in={filtersOpen}>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5 }}>
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{ width: "100%" }}
                component="form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPage(0);
                  loadTorneos();
                }}
              >
                {tab !== 2 && tab !== 3 && tab !== 4 && (
                  <TextField
                    size="small"
                    placeholder="Nombre de torneo..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(0);
                    }}
                    sx={{ flex: 1, minWidth: 160 }}
                  />
                )}
                {tab === 3 && (
                  <TextField
                    size="small"
                    placeholder="Buscar jugador (apellido o nombre)..."
                    value={jugadorSearch}
                    onChange={(e) => setJugadorSearch(e.target.value)}
                    sx={{ flex: 1, minWidth: 180 }}
                  />
                )}
                {tab === 4 && (
                  <TextField
                    size="small"
                    placeholder="Buscar director técnico (apellido o nombre)..."
                    value={ctSearch}
                    onChange={(e) => setCtSearch(e.target.value)}
                    sx={{ flex: 1, minWidth: 180 }}
                  />
                )}
                <Stack direction="row" spacing={1} sx={{ flex: { sm: 2 }, width: "100%", minWidth: 0 }}>
                  {tab !== 2 && (
                    <TextField
                      size="small"
                      placeholder="Año"
                      sx={{ width: { xs: 72, sm: 90 }, flexShrink: 0 }}
                      value={fechaFiltro}
                      onChange={(e) => {
                        setFechaFiltro(e.target.value);
                        setPage(0);
                      }}
                    />
                  )}
                  <FormControl size="small" sx={{ flex: 1.3, minWidth: 0 }}>
                    <InputLabel shrink>Categoría</InputLabel>
                    <Select
                      multiple
                      displayEmpty
                      label="Categoría"
                      value={tipoFiltro}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTipoFiltro(typeof val === "string" ? val.split(",") : val);
                        setPage(0);
                      }}
                      renderValue={(selected) => {
                        if (!selected || selected.length === 0) return "Todas";
                        return selected
                          .map((id) => tiposCat.find((tc) => String(tc.id) === String(id))?.nombre || id)
                          .join(", ");
                      }}
                    >
                      {categoriasVisibles.map((tc) => {
                        const idStr = String(tc.id);
                        return (
                          <MenuItem key={tc.id} value={idStr}>
                            <Checkbox size="small" checked={tipoFiltro.includes(idStr)} />
                            <ListItemText primary={tc.nombre} />
                          </MenuItem>
                        );
                      })}
                    </Select>
                  </FormControl>
                  {tab === 0 && (
                    <FormControl size="small" sx={{ flex: 1, minWidth: 0 }}>
                      <InputLabel>Estado</InputLabel>
                      <Select
                        label="Estado"
                        value={estadoFiltro}
                        onChange={(e) => {
                          setEstadoFiltro(e.target.value);
                          setPage(0);
                        }}
                      >
                        <MenuItem value="2">Todos</MenuItem>
                        <MenuItem value="0">En curso</MenuItem>
                        <MenuItem value="1">Finalizado</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  {tab === 3 && (
                    <FormControl size="small" sx={{ flex: 1, minWidth: 0 }}>
                      <InputLabel>Estado</InputLabel>
                      <Select
                        label="Estado"
                        value={jugadorEstado}
                        onChange={(e) => setJugadorEstado(e.target.value)}
                      >
                        <MenuItem value="0">Activos</MenuItem>
                        <MenuItem value="1">Inactivos</MenuItem>
                        <MenuItem value="all">Todos</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  {tab === 4 && (
                    <FormControl size="small" sx={{ flex: 1, minWidth: 0 }}>
                      <InputLabel>Estado</InputLabel>
                      <Select
                        label="Estado"
                        value={ctEstado}
                        onChange={(e) => setCtEstado(e.target.value)}
                      >
                        <MenuItem value="all">Todos</MenuItem>
                        <MenuItem value="0">Activos</MenuItem>
                        <MenuItem value="1">Inactivos</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  {tab === 2 && (
                    <FormControl size="small" sx={{ flex: 1, minWidth: 0 }}>
                      <InputLabel>Equipo Talleres</InputLabel>
                      <Select
                        label="Equipo Talleres"
                        value={talleresEquipoFiltro}
                        onChange={(e) => setTalleresEquipoFiltro(e.target.value)}
                      >
                        <MenuItem value="all">Todos (A y B)</MenuItem>
                        <MenuItem value="1">Talleres A</MenuItem>
                        <MenuItem value="2">Talleres B</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  <Tooltip title="Limpiar filtros">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSearch("");
                        setFechaFiltro("");
                        setTipoFiltro([]);
                        setEstadoFiltro("0");
                        setTalleresEquipoFiltro("all");
                        setJugadorSearch("");
                        setJugadorEstado("0");
                        setPlSortBy("pj");
                        setPlSortDir("desc");
                        setCtSearch("");
                        setCtEstado("all");
                        setCtSortBy("titulos");
                        setCtSortDir("desc");
                        setPage(0);
                      }}
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1.5,
                        px: 1,
                        flexShrink: 0,
                      }}
                    >
                      <RotateCcw size={16} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
              {tab === 3 && (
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
                      onClick={() => {
                        if (plSortBy === col) {
                          setPlSortDir((d) => (d === "asc" ? "desc" : "asc"));
                        } else {
                          setPlSortBy(col);
                          setPlSortDir(col === "jugador" ? "asc" : "desc");
                        }
                      }}
                      sx={{ fontWeight: 700, flexShrink: 0 }}
                    />
                  ))}
                </Stack>
              )}
              {tab === 4 && (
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
                    ["dt", "DT"],
                    ["titulos", "Títulos"],
                    ["efectividad", "Efectividad %"],
                    ["torneos", "Torneos"],
                    ["pj", "PJ"],
                    ["pg", "PG"],
                    ["pp", "PP"],
                    ["gf", "GF"],
                    ["dif", "DIF"],
                  ].map(([col, label]) => (
                    <Chip
                      key={col}
                      size="small"
                      label={ctSortBy === col ? `${label} ${ctSortDir === "asc" ? "↑" : "↓"}` : label}
                      color={ctSortBy === col ? "primary" : "default"}
                      variant={ctSortBy === col ? "filled" : "outlined"}
                      onClick={() => {
                        if (ctSortBy === col) {
                          setCtSortDir((d) => (d === "asc" ? "desc" : "asc"));
                        } else {
                          setCtSortBy(col);
                          setCtSortDir(col === "dt" ? "asc" : "desc");
                        }
                      }}
                      sx={{ fontWeight: 700, flexShrink: 0 }}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>
        </Collapse>
      </Stack>

      {tab === 0 && (() => {
        const filteredItems = items.filter((t) => {
          if (soloCopas === "copa") return t.copa === 1;
          if (soloCopas === "nacional") return t.tipo === 1 && t.copa !== 1;
          if (soloCopas === "anual") return /anual/i.test(t.nombre || "");
          if (soloCopas === "local") return t.copa !== 1 && t.tipo !== 1 && !/anual/i.test(t.nombre || "");
          return true;
        });
        const byYear = new Map();
        for (const t of filteredItems) {
          const y = t.fecha || "Sin año";
          if (!byYear.has(y)) byYear.set(y, []);
          byYear.get(y).push(t);
        }
        const years = Array.from(byYear.entries()).sort((a, b) =>
          String(b[0]).localeCompare(String(a[0]))
        );

        return (
          <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ flexShrink: 0 }}>
              {[
                { val: "2", label: "Todos", color: "primary" },
                { val: "0", label: "En curso", color: "success" },
                { val: "1", label: "Finalizado", color: "inherit" },
              ].map((opt) => (
                <Button
                  key={opt.val}
                  size="small"
                  color={opt.color}
                  variant={estadoFiltro === opt.val ? "contained" : "outlined"}
                  onClick={() => {
                    setEstadoFiltro(opt.val);
                    setPage(0);
                  }}
                >
                  {opt.label}
                </Button>
              ))}
              <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" }, mx: 0.5 }} />
              {[
                { val: "all", label: "Todos", color: "primary" },
                { val: "local", label: "Torneos Locales", color: "primary" },
                { val: "copa", label: "Copas", color: "warning" },
                { val: "nacional", label: "Nacionales", color: "info" },
                { val: "anual", label: "Final Anual", color: "secondary" },
              ].map((opt) => (
                <Button
                  key={opt.val}
                  size="small"
                  color={opt.color}
                  variant={soloCopas === opt.val ? "contained" : "outlined"}
                  onClick={() => {
                    setSoloCopas(opt.val);
                    setPage(0);
                  }}
                >
                  {opt.label}
                </Button>
              ))}
            </Stack>
            <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
              <Stack spacing={2}>
                {years.map(([year, list]) => (
                  <Paper key={year} variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          bgcolor: "primary.main",
                        }}
                      />
                      <Typography variant="subtitle1" fontWeight={800}>
                        {year}
                      </Typography>
                      <Chip
                        label={list.length}
                        size="small"
                        sx={{ height: 22, fontWeight: 700, bgcolor: "action.hover" }}
                      />
                    </Stack>
                    <Grid container spacing={1.25}>
                      {list.map((t) => (
                        <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={t.id}>
                          <Card
                            variant="outlined"
                            sx={{
                              height: "100%",
                              position: "relative",
                              borderRadius: 2.5,
                              transition: "transform 0.15s, border-color 0.15s, box-shadow 0.15s",
                              "&:hover": {
                                transform: "translateY(-3px)",
                                borderColor: "primary.main",
                                boxShadow: 3,
                              },
                            }}
                          >
                            {isAuthenticated && (
                              <Tooltip title="Ver plantel y sanciones">
                                <IconButton
                                  size="small"
                                  component={RouterLink}
                                  to={`/torneos/${t.id}?tab=plantel`}
                                  onClick={(e) => e.stopPropagation()}
                                  sx={{
                                    position: "absolute",
                                    top: 6,
                                    left: 6,
                                    zIndex: 2,
                                    width: 26,
                                    height: 26,
                                    bgcolor: "background.paper",
                                    border: "1px solid",
                                    borderColor: "divider",
                                    color: "primary.main",
                                  }}
                                >
                                  <Users size={13} />
                                </IconButton>
                              </Tooltip>
                            )}
                            {isAdmin && (
                              <Stack
                                direction="row"
                                spacing={0.25}
                                sx={{ position: "absolute", top: 6, right: 6, zIndex: 2 }}
                              >
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openEdit(t);
                                  }}
                                  sx={{ width: 26, height: 26, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
                                >
                                  <Pencil size={13} />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDelete(t);
                                  }}
                                  sx={{ width: 26, height: 26, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
                                >
                                  <Trash2 size={13} />
                                </IconButton>
                              </Stack>
                            )}
                            <CardActionArea
                              component={RouterLink}
                              to={`/torneos/${t.id}`}
                              sx={{
                                p: 2,
                                height: "100%",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "space-between",
                                textAlign: "center",
                                gap: 1,
                              }}
                            >
                              {t.campeonNombre ? (
                                <Tooltip title={`Campeón: ${t.campeonNombre}`}>
                                  <Avatar
                                    variant="square"
                                    src={
                                      t.campeonId === 1
                                        ? "/escudo.png"
                                        : t.campeonEscudo
                                          ? apiUrl(`escudos/${t.campeonEscudo}`)
                                          : undefined
                                    }
                                    alt={t.campeonNombre}
                                    sx={{ width: 52, height: 52, bgcolor: "transparent" }}
                                    imgProps={{ style: { objectFit: "contain" } }}
                                  >
                                    <Trophy size={28} />
                                  </Avatar>
                                </Tooltip>
                              ) : (
                                <Box
                                  sx={{
                                    width: 52,
                                    height: 52,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    bgcolor: "rgba(30, 86, 153, 0.12)",
                                    color: "primary.main",
                                  }}
                                >
                                  <Trophy size={26} />
                                </Box>
                              )}
                              <Box minWidth={0} width="100%">
                                <Typography variant="subtitle2" fontWeight={800} noWrap>
                                  {t.tipoCategoriaNombre || "-"}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                    minHeight: 32,
                                  }}
                                >
                                  {t.nombre}
                                </Typography>
                                {(t.dtNombre || t.dtBNombre) && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    noWrap
                                    sx={{ display: "block", fontSize: "0.68rem", opacity: 0.85, mt: 0.25 }}
                                  >
                                    {t.hasTalleresA && t.hasTalleresB && t.dtBNombre
                                      ? `A: ${t.dtNombre || "-"} · B: ${t.dtBNombre}`
                                      : `DT: ${t.dtNombre || t.dtBNombre}`}
                                  </Typography>
                                )}
                              </Box>
                              <Chip
                                label={t.estado === 1 ? "Finalizado" : "En curso"}
                                color={t.estado === 1 ? "default" : "success"}
                                size="small"
                                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }}
                              />
                            </CardActionArea>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                ))}
                {filteredItems.length === 0 && (
                  <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                    <Typography color="text.secondary">Sin torneos</Typography>
                  </Paper>
                )}
              </Stack>
            </Box>
          </Stack>
        );
      })()}

      {tab === 1 && (
        <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ flexShrink: 0 }}>
            <Button
              size="small"
              variant={soloCopas === "all" ? "contained" : "outlined"}
              onClick={() => {
                setSoloCopas("all");
                setCampeonesFiltro([]);
                setPage(0);
              }}
            >
              Todos
            </Button>
            <Button
              size="small"
              variant={soloCopas === "local" ? "contained" : "outlined"}
              color="primary"
              onClick={() => {
                setSoloCopas("local");
                setCampeonesFiltro([]);
                setPage(0);
              }}
            >
              Torneos Locales
            </Button>
            <Button
              size="small"
              variant={soloCopas === "copa" ? "contained" : "outlined"}
              color="warning"
              onClick={() => {
                setSoloCopas("copa");
                setCampeonesFiltro([]);
                setPage(0);
              }}
            >
              Copas
            </Button>
            <Button
              size="small"
              variant={soloCopas === "nacional" ? "contained" : "outlined"}
              color="info"
              onClick={() => {
                setSoloCopas("nacional");
                setCampeonesFiltro([]);
                setPage(0);
              }}
            >
              Nacionales
            </Button>
            <Button
              size="small"
              variant={soloCopas === "anual" ? "contained" : "outlined"}
              color="secondary"
              onClick={() => {
                setSoloCopas("anual");
                setCampeonesFiltro([]);
                setPage(0);
              }}
            >
              Final Anual
            </Button>
            {campeonesFiltro.length > 0 && (
              <>
                <Button
                  size="small"
                  variant={mostrarTodosEscudos ? "contained" : "outlined"}
                  onClick={() => setMostrarTodosEscudos((v) => !v)}
                >
                  {mostrarTodosEscudos ? "Ocultar catálogo de escudos" : "+ Comparar otro club"}
                </Button>
                <Button
                  size="small"
                  color="inherit"
                  variant="outlined"
                  onClick={() => {
                    setCampeonesFiltro([]);
                    setMostrarTodosEscudos(false);
                    setPage(0);
                  }}
                >
                  Limpiar selección ({campeonesFiltro.length})
                </Button>
              </>
            )}
          </Stack>

          {/* Comparativa de Escudos Seleccionados */}
          <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
            <Stack spacing={2.5}>
              {selectedRanking.length > 0 && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                    Comparativa de Títulos ({selectedRanking.length}{" "}
                    {selectedRanking.length === 1 ? "equipo seleccionado" : "equipos seleccionados"})
                  </Typography>
                  <Grid container spacing={1.5}>
                    {selectedRanking.map((r) => {
                      const isTalleres = r.id === 1 || r.id === 2;
                      const expandedCols = {
                        xs: 12,
                        sm: selectedRanking.length === 1 ? 12 : 6,
                        md: Math.max(3, Math.floor(12 / selectedRanking.length)),
                      };
                      const topCats = Object.entries(r.categorias)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 4);
                      return (
                        <Grid size={expandedCols} key={r.key}>
                          <Card
                            variant="outlined"
                            sx={{
                              height: "100%",
                              borderColor: isTalleres ? "primary.main" : "secondary.main",
                              bgcolor: isTalleres
                                ? "rgba(30, 86, 153, 0.12)"
                                : "rgba(217, 39, 54, 0.10)",
                            }}
                          >
                            <CardActionArea
                              onClick={() => toggleCampeon(r.key)}
                              sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 1.25 }}
                            >
                              <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar
                                  variant="square"
                                  src={r.id === 1 ? "/escudo.png" : r.escudo ? apiUrl(`escudos/${r.escudo}`) : undefined}
                                  alt={r.nombre}
                                  sx={{ width: 64, height: 64, bgcolor: "transparent" }}
                                  imgProps={{ style: { objectFit: "contain" } }}
                                >
                                  {r.nombre?.[0]}
                                </Avatar>
                                <Box minWidth={0} flex={1}>
                                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                                    {r.nombre}
                                  </Typography>
                                  <Chip
                                    label={`${r.count} ${r.count === 1 ? "título" : "títulos"}`}
                                    size="small"
                                    color={isTalleres ? "secondary" : "primary"}
                                    sx={{ height: 22, fontWeight: 800, mt: 0.25 }}
                                  />
                                </Box>
                              </Stack>
                              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                <Chip size="small" variant="outlined" label={`Locales: ${r.locales}`} />
                                <Chip size="small" variant="outlined" color="warning" label={`Copas: ${r.copas}`} />
                                {r.nacionales > 0 && (
                                  <Chip size="small" variant="outlined" color="info" label={`Nac: ${r.nacionales}`} />
                                )}
                              </Stack>
                              {topCats.length > 0 && (
                                <Typography variant="caption" color="text.secondary">
                                  {topCats.map(([cat, cnt]) => `${cat}: ${cnt}`).join(" • ")}
                                </Typography>
                              )}
                            </CardActionArea>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Paper>
              )}

              {/* Vitrina de Escudos y Títulos */}
              {showAllGrid && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                    Títulos por Equipo (hacé clic en uno o más escudos para comparar)
                  </Typography>
                  <Grid container spacing={1.25}>
                    {ranking.map((r) => {
                      const selected = campeonesFiltro.includes(r.key);
                      const isTalleres = r.id === 1 || r.id === 2;
                      return (
                        <Grid size={{ xs: 6, sm: 4, md: 2 }} key={r.key}>
                          <Card
                            variant="outlined"
                            sx={{
                              height: "100%",
                              borderColor: selected
                                ? "secondary.main"
                                : isTalleres
                                  ? "primary.main"
                                  : "divider",
                              bgcolor: selected
                                ? "rgba(217, 39, 54, 0.14)"
                                : isTalleres
                                  ? "rgba(30, 86, 153, 0.12)"
                                  : "transparent",
                              transition: "transform 0.15s, border-color 0.15s",
                              "&:hover": { transform: "translateY(-2px)", borderColor: "primary.main" },
                            }}
                          >
                            <CardActionArea
                              onClick={() => toggleCampeon(r.key)}
                              sx={{
                                p: 1,
                                height: "100%",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: 0.5,
                              }}
                            >
                              <Avatar
                                variant="square"
                                src={r.id === 1 ? "/escudo.png" : r.escudo ? apiUrl(`escudos/${r.escudo}`) : undefined}
                                alt={r.nombre}
                                sx={{ width: 64, height: 64, bgcolor: "transparent" }}
                                imgProps={{ style: { objectFit: "contain" } }}
                              >
                                {r.nombre?.[0]}
                              </Avatar>
                              <Box textAlign="center" minWidth={0} width="100%">
                                <Typography
                                  variant="caption"
                                  fontWeight={700}
                                  noWrap
                                  sx={{ display: "block", maxWidth: "100%" }}
                                >
                                  {r.nombre}
                                </Typography>
                                <Chip
                                  label={`${r.count}`}
                                  size="small"
                                  color={isTalleres ? "secondary" : "primary"}
                                  sx={{ height: 22, fontWeight: 800, mt: 0.25 }}
                                />
                              </Box>
                            </CardActionArea>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Paper>
              )}

              <TableContainer
                component={Paper}
                variant="outlined"
              >
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Año</TableCell>
                      <TableCell>Torneo / Copa</TableCell>
                      <TableCell>Categoría</TableCell>
                      <TableCell>Campeón</TableCell>
                      <TableCell align="right">Ver</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedPalmares.map((t) => (
                      <TableRow key={t.id} hover>
                        <TableCell>{t.fecha}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{t.nombre}</TableCell>
                        <TableCell>{t.tipoCategoriaNombre || "-"}</TableCell>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {t.campeonEscudo && (
                              <Avatar
                                src={apiUrl(`escudos/${t.campeonEscudo}`)}
                                sx={{ width: 24, height: 24, bgcolor: "transparent" }}
                                imgProps={{ style: { objectFit: "contain" } }}
                              />
                            )}
                            <Chip
                              icon={<Trophy size={13} />}
                              label={t.campeonNombre}
                              color="warning"
                              size="small"
                              variant="outlined"
                            />
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            component={RouterLink}
                            to={`/torneos/${t.id}`}
                            sx={{
                              width: 34,
                              height: 34,
                              bgcolor: "action.hover",
                              border: "1px solid",
                              borderColor: "divider",
                              color: "primary.main",
                              "&:hover": {
                                bgcolor: "primary.main",
                                borderColor: "primary.main",
                                color: "primary.contrastText",
                              },
                            }}
                          >
                            <BarChart3 size={17} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {paginatedPalmares.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Sin campeones registrados
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  component="div"
                  count={palmares.length}
                  page={page}
                  onPageChange={(_, p) => setPage(p)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[10, 25, 50]}
                  labelRowsPerPage="Filas:"
                />
              </TableContainer>
            </Stack>
          </Box>
        </Stack>
      )}

      {tab === 2 && (
        <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ flexShrink: 0 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Próximos Partidos de Talleres
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<FileDown size={16} />}
              onClick={exportAgendaPdf}
              disabled={filteredAgenda.length === 0}
            >
              Exportar
            </Button>
          </Stack>
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Categoría</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Día / Hora</TableCell>
                  <TableCell align="right">Local</TableCell>
                  <TableCell align="center">vs</TableCell>
                  <TableCell>Visitante</TableCell>
                  <TableCell>Cancha / Sede</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAgenda.map((m, i) => {
                  const defaultSede = m.cancha || m.sede || m.equipoLocalNombre || m.local || "";
                  const sedeVal = canchaOverrides[m.id] ?? defaultSede;
                  return (
                    <TableRow key={m.id || i} hover>
                      <TableCell>{m.tipoCategoriaNombre || m.categoria || "-"}</TableCell>
                      <TableCell>{formatAgendaFecha(m.fechaNro, m.cantFecha, m.fase)}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{m.fecha || m.fechaHora || "-"}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: m.equipoLocalId === 1 || m.equipoLocalId === 2 ? 800 : 500 }}>
                        {m.equipoLocalNombre || m.local || "-"}
                      </TableCell>
                      <TableCell align="center" sx={{ color: "text.secondary" }}>
                        vs
                      </TableCell>
                      <TableCell sx={{ fontWeight: m.equipoVisitanteId === 1 || m.equipoVisitanteId === 2 ? 800 : 500 }}>
                        {m.equipoVisitanteNombre || m.visitante || "-"}
                      </TableCell>
                      <TableCell>
                        <TextField
                          size="small"
                          value={sedeVal}
                          onChange={(e) =>
                            setCanchaOverrides((prev) => ({ ...prev, [m.id]: e.target.value }))
                          }
                          sx={{ minWidth: 160, "& input": { fontSize: "0.85rem", py: 0.5 } }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredAgenda.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No hay próximos partidos programados para Talleres
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}

      {tab === 3 && (() => {
        const sortedPlantel = [...filteredPlantel].sort((a, b) => {
          const dir = plSortDir === "asc" ? 1 : -1;
          if (plSortBy === "jugador") {
            const na = `${a.apellido || ""}, ${a.nombre || ""}`;
            const nb = `${b.apellido || ""}, ${b.nombre || ""}`;
            return na.localeCompare(nb, "es") * dir;
          }
          return ((Number(a[plSortBy]) || 0) - (Number(b[plSortBy]) || 0)) * dir;
        });

        return (
          <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
            <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
              <Grid container spacing={1.5}>
                {sortedPlantel.map((p) => {
                  const initials = `${(p.apellido || "")[0] || ""}${(p.nombre || "")[0] || ""}`.toUpperCase();
                  return (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} key={p.personaId}>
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
                            src={p.tieneFoto ? apiUrl(`personas/${p.personaId}/foto`) : undefined}
                            alt={`${p.apellido}, ${p.nombre}`}
                            sx={{ width: 46, height: 46, bgcolor: "primary.main", fontWeight: 800, fontSize: "0.9rem" }}
                          >
                            {initials}
                          </Avatar>
                          <Box minWidth={0} flex={1}>
                            <Typography variant="subtitle2" fontWeight={800} noWrap>
                              {p.apellido}, {p.nombre}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.pj} PJ · {p.gol} {p.gol === 1 ? "gol" : "goles"}
                            </Typography>
                          </Box>
                          <Tooltip title="Ver historial del jugador">
                            <IconButton size="small" color="primary" onClick={() => setHistPersonaId(p.personaId)}>
                              <BarChart3 size={16} />
                            </IconButton>
                          </Tooltip>
                        </Stack>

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
                            ["PJ", p.pj],
                            ["GOL", p.gol],
                            ["AM", p.amarilla],
                            ["AZ", p.azul],
                            ["FAL", p.falta],
                            ["SUSP", p.suspendido],
                          ].map(([lbl, val]) => (
                            <Box key={lbl}>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem", fontWeight: 700, display: "block" }}>
                                {lbl}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight={800}
                                color={
                                  lbl === "AM" && Number(val) > 0
                                    ? "warning.main"
                                    : lbl === "AZ" && Number(val) > 0
                                      ? "primary.main"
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
                {sortedPlantel.length === 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                      <Typography color="text.secondary">Sin jugadores para mostrar</Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </Box>
          </Stack>
        );
      })()}

      {tab === 4 && (() => {
        const sortedCt = [...filteredCt].sort((a, b) => {
          const dir = ctSortDir === "asc" ? 1 : -1;
          if (ctSortBy === "dt") {
            const na = `${a.apellido || ""}, ${a.nombre || ""}`;
            const nb = `${b.apellido || ""}, ${b.nombre || ""}`;
            return na.localeCompare(nb, "es") * dir;
          }
          const diff = ((Number(a[ctSortBy]) || 0) - (Number(b[ctSortBy]) || 0)) * dir;
          if (diff !== 0) return diff;
          return ((Number(b.efectividad) || 0) - (Number(a.efectividad) || 0)) || ((Number(b.pj) || 0) - (Number(a.pj) || 0));
        });

        const getEffColor = (pct) => {
          if (pct >= 65) return "success";
          if (pct >= 45) return "warning";
          return "error";
        };

        return (
          <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
            <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
              <Grid container spacing={1.5}>
                {sortedCt.map((d) => {
                  const initials = `${(d.apellido || "")[0] || ""}${(d.nombre || "")[0] || ""}`.toUpperCase();
                  const effColor = getEffColor(Number(d.efectividad || 0));
                  return (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={d.personaId}>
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
                            src={d.tieneFoto ? apiUrl(`personas/${d.personaId}/foto`) : undefined}
                            alt={`${d.apellido}, ${d.nombre}`}
                            sx={{ width: 50, height: 50, bgcolor: "primary.main", fontWeight: 800, fontSize: "0.95rem" }}
                          >
                            {initials}
                          </Avatar>
                          <Box minWidth={0} flex={1}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Typography variant="subtitle2" fontWeight={800} noWrap>
                                {d.apellido}, {d.nombre}
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap mt={0.25}>
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                {d.torneos} {d.torneos === 1 ? "torneo" : "torneos"}
                              </Typography>
                              {Number(d.titulos) > 0 && (
                                <Chip
                                  size="small"
                                  icon={<Trophy size={12} />}
                                  label={`${d.titulos}`}
                                  color="warning"
                                  variant="outlined"
                                  sx={{ height: 20, fontWeight: 800, "& .MuiChip-label": { px: 0.75 } }}
                                />
                              )}
                            </Stack>
                          </Box>
                          <Tooltip title="Ver detalle del DT">
                            <IconButton size="small" color="primary" onClick={() => setCtPersonaId(d.personaId)}>
                              <BarChart3 size={17} />
                            </IconButton>
                          </Tooltip>
                        </Stack>

                        {Array.isArray(d.categorias) && d.categorias.length > 0 && (
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {d.categorias.slice(0, 4).map((cat) => (
                              <Chip
                                key={cat}
                                size="small"
                                label={cat}
                                sx={{ height: 20, fontSize: "0.67rem", fontWeight: 700, bgcolor: "action.hover" }}
                              />
                            ))}
                            {d.categorias.length > 4 && (
                              <Chip
                                size="small"
                                label={`+${d.categorias.length - 4}`}
                                sx={{ height: 20, fontSize: "0.67rem", fontWeight: 700, bgcolor: "action.hover" }}
                              />
                            )}
                          </Stack>
                        )}

                        <Box>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.4}>
                            <Typography variant="caption" color="text.secondary" fontWeight={700}>
                              Efectividad ({d.pctPg}% vic.)
                            </Typography>
                            <Typography variant="caption" fontWeight={800} color={`${effColor}.main`}>
                              {d.efectividad}%
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(100, Math.max(0, Number(d.efectividad || 0)))}
                            color={effColor}
                            sx={{ height: 7, borderRadius: 3.5 }}
                          />
                        </Box>

                        <Box
                          sx={{
                            mt: "auto",
                            display: "grid",
                            gridTemplateColumns: "repeat(4, 1fr)",
                            gap: 0.75,
                            textAlign: "center",
                            p: 1,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                          }}
                        >
                          {[
                            ["PJ", d.pj],
                            ["PG", d.pg],
                            ["PE", d.pe],
                            ["PP", d.pp],
                            ["GF", d.gf],
                            ["GC", d.gc],
                            ["GF/PJ", d.gfPj],
                            ["GC/PJ", d.gcPj],
                          ].map(([lbl, val]) => (
                            <Box key={lbl}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontSize: "0.64rem", fontWeight: 700, display: "block" }}
                              >
                                {lbl}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight={800}
                                color={
                                  lbl === "PG"
                                    ? "success.main"
                                    : lbl === "PP" && Number(val) > 0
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
                  );
                })}
                {sortedCt.length === 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
                      <Typography color="text.secondary">Sin directores técnicos para mostrar</Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </Box>
          </Stack>
        );
      })()}

      <JugadorHistorialDialog
        personaId={histPersonaId}
        open={Boolean(histPersonaId)}
        onClose={() => setHistPersonaId(null)}
      />

      <CuerpoTecnicoDialog
        personaId={ctPersonaId}
        open={Boolean(ctPersonaId)}
        onClose={() => setCtPersonaId(null)}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar torneo" : "Nuevo torneo"}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  label="Nombre"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Año"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Categoría</InputLabel>
                  <Select
                    label="Categoría"
                    value={form.tipoCategoriaId}
                    onChange={(e) => setForm({ ...form, tipoCategoriaId: e.target.value })}
                  >
                    {categoriasTorneo.map((tc) => (
                      <MenuItem key={tc.id} value={tc.id}>
                        {tc.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Cant. fechas regulares"
                  type="number"
                  value={form.cantFecha}
                  onChange={(e) => setForm({ ...form, cantFecha: Number(e.target.value) })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Tipo de Torneo</InputLabel>
                  <Select
                    label="Tipo de Torneo"
                    value={form.copa === 1 ? "copa" : form.tipo === 1 ? "nacional" : "local"}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "copa") setForm({ ...form, tipo: 0, copa: 1 });
                      else if (v === "nacional") setForm({ ...form, tipo: 1, copa: 0 });
                      else setForm({ ...form, tipo: 0, copa: 0 });
                    }}
                  >
                    <MenuItem value="local">Torneo Local (3 pts)</MenuItem>
                    <MenuItem value="nacional">Nacional (2 pts)</MenuItem>
                    <MenuItem value="copa">Copa</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Instancia PlayOff</InputLabel>
                  <Select
                    label="Instancia PlayOff"
                    value={form.fase ?? 0}
                    onChange={(e) => setForm({ ...form, fase: Number(e.target.value) })}
                  >
                    <MenuItem value={0}>Sin PlayOff (Solo regular)</MenuItem>
                    <MenuItem value={32}>Desde 16vos de Final</MenuItem>
                    <MenuItem value={16}>Desde Octavos de Final</MenuItem>
                    <MenuItem value={8}>Desde Cuartos de Final</MenuItem>
                    <MenuItem value={4}>Desde Semifinales</MenuItem>
                    <MenuItem value={2}>Final directa</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Cant. Zonas"
                  type="number"
                  value={form.zona ?? 0}
                  onChange={(e) => setForm({ ...form, zona: Number(e.target.value) })}
                  fullWidth
                  size="small"
                  inputProps={{ min: 0 }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    label="Estado"
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: Number(e.target.value) })}
                  >
                    <MenuItem value={0}>En curso</MenuItem>
                    <MenuItem value={1}>Finalizado</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              {(() => {
                const hasA = torneoClubes.some((c) => Number(c.equipoId) === 1);
                const hasB = torneoClubes.some((c) => Number(c.equipoId) === 2);
                if (hasA && hasB) {
                  return (
                    <>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Autocomplete
                          size="small"
                          options={allPersonas}
                          value={allPersonas.find((p) => Number(p.id) === Number(form.dtId)) || null}
                          onChange={(_, v) => setForm({ ...form, dtId: v ? Number(v.id) : 0 })}
                          getOptionLabel={(o) => `${o.apellido || ""}, ${o.nombre || ""}`.trim()}
                          isOptionEqualToValue={(o, v) => Number(o.id) === Number(v.id)}
                          renderInput={(params) => <TextField {...params} label="DT — Talleres A" />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Autocomplete
                          size="small"
                          options={allPersonas}
                          value={allPersonas.find((p) => Number(p.id) === Number(form.dtBId)) || null}
                          onChange={(_, v) => setForm({ ...form, dtBId: v ? Number(v.id) : 0 })}
                          getOptionLabel={(o) => `${o.apellido || ""}, ${o.nombre || ""}`.trim()}
                          isOptionEqualToValue={(o, v) => Number(o.id) === Number(v.id)}
                          renderInput={(params) => <TextField {...params} label="DT — Talleres B" />}
                        />
                      </Grid>
                    </>
                  );
                }
                return (
                  <Grid size={{ xs: 12 }}>
                    <Autocomplete
                      size="small"
                      options={allPersonas}
                      value={allPersonas.find((p) => Number(p.id) === Number(form.dtId)) || null}
                      onChange={(_, v) => setForm({ ...form, dtId: v ? Number(v.id) : 0 })}
                      getOptionLabel={(o) => `${o.apellido || ""}, ${o.nombre || ""}`.trim()}
                      isOptionEqualToValue={(o, v) => Number(o.id) === Number(v.id)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={hasB && !hasA ? "Director Técnico (DT — Talleres B)" : "Director Técnico (DT)"}
                        />
                      )}
                    />
                  </Grid>
                );
              })()}
              {editingId && (
                <>
                  <Grid size={{ xs: 12, sm: form.zona >= 2 ? 4 : 12 }}>
                    <Autocomplete
                      size="small"
                      options={allEquipos}
                      value={allEquipos.find((e) => (e.EquipoId || e.id) === form.campeonId) || null}
                      onChange={(_, v) => setForm({ ...form, campeonId: v ? v.EquipoId || v.id : 0 })}
                      getOptionLabel={(o) => o.EquipoNombre || o.nombre || ""}
                      renderInput={(params) => <TextField {...params} label="Campeón" />}
                    />
                  </Grid>
                  {form.zona >= 2 && (
                    <>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Autocomplete
                          size="small"
                          options={allEquipos}
                          value={allEquipos.find((e) => (e.EquipoId || e.id) === form.campeon1Id) || null}
                          onChange={(_, v) => setForm({ ...form, campeon1Id: v ? v.EquipoId || v.id : 0 })}
                          getOptionLabel={(o) => o.EquipoNombre || o.nombre || ""}
                          renderInput={(params) => <TextField {...params} label="Campeón Zona 1" />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Autocomplete
                          size="small"
                          options={allEquipos}
                          value={allEquipos.find((e) => (e.EquipoId || e.id) === form.campeon2Id) || null}
                          onChange={(_, v) => setForm({ ...form, campeon2Id: v ? v.EquipoId || v.id : 0 })}
                          getOptionLabel={(o) => o.EquipoNombre || o.nombre || ""}
                          renderInput={(params) => <TextField {...params} label="Campeón Zona 2" />}
                        />
                      </Grid>
                    </>
                  )}
                </>
              )}
            </Grid>
            {editingId && (
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <Divider />
                <Typography variant="subtitle2" fontWeight={700}>
                  Equipos participantes ({torneoClubes.length})
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
                  <Autocomplete
                    size="small"
                    fullWidth
                    options={allEquipos}
                    value={equipoSel}
                    onChange={(_, v) => setEquipoSel(v)}
                    getOptionLabel={(o) => o.EquipoNombre || o.nombre || ""}
                    renderInput={(params) => <TextField {...params} label="Agregar equipo" />}
                  />
                  <TextField
                    size="small"
                    label="Zona"
                    value={zonaClub}
                    onChange={(e) => setZonaClub(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 90 } }}
                    inputProps={{ maxLength: 3 }}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleAddClub}
                    disabled={!equipoSel}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    Agregar
                  </Button>
                </Stack>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {torneoClubes.map((c) => (
                    <Chip
                      key={`${c.clubId}-${c.equipoId}`}
                      size="small"
                      label={`${c.equipoNombre || c.clubNombre}${c.zona ? ` (${c.zona})` : ""}`}
                      onDelete={() => handleRemoveClub(c.clubId, c.equipoId)}
                    />
                  ))}
                  {torneoClubes.length === 0 && (
                    <Typography variant="caption" color="text.secondary">
                      Sin equipos cargados todavía.
                    </Typography>
                  )}
                </Stack>
              </Stack>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
};
