import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ArrowLeft, ChevronLeft, ChevronRight, History, Pencil, Plus, Trash2 } from "lucide-react";
import { Link as RouterLink, useParams } from "react-router-dom";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const EMPTY_STATS = {
  nroCamiseta: 0,
  gol: 0,
  amarilla: 0,
  azul: 0,
  falta: 0,
  suspendido: 0,
  fechasSuspension: 0,
  capitan: false,
  ptInicio: 0,
  ptFin: 0,
  stInicio: 0,
  stFin: 0,
};

export const FichaPartidoPage = () => {
  const { partidoId } = useParams();
  const { canWrite } = useAuth();

  const [partido, setPartido] = useState(null);
  const [jugadores, setJugadores] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [histOpen, setHistOpen] = useState(false);
  const [prevPartidoId, setPrevPartidoId] = useState(null);
  const [nextPartidoId, setNextPartidoId] = useState(null);
  const [error, setError] = useState("");

  // Paginación 10 filas por defecto
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Alta rápida
  const [personaOptions, setPersonaOptions] = useState([]);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [nroCamiseta, setNroCamiseta] = useState(0);

  // Edición de estadísticas
  const [editItem, setEditItem] = useState(null);
  const [statsForm, setStatsForm] = useState(EMPTY_STATS);

  const loadFicha = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get(`/planilla/partido/${partidoId}`);
      setPartido(data.partido);
      setJugadores(data.jugadores || []);
      setHistorial(data.historial || []);
      setPrevPartidoId(data.prevPartidoId || null);
      setNextPartidoId(data.nextPartidoId || null);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando ficha del partido");
    }
  }, [partidoId]);

  useEffect(() => {
    loadFicha();
    apiClient
      .get("/personas", { params: { estado: 1, limit: 100 } })
      .then(({ data }) => setPersonaOptions(data.items || []))
      .catch(() => {});
  }, [loadFicha]);

  const handleSearchPersonas = async (q) => {
    if (!q || q.length < 2) return;
    try {
      const { data } = await apiClient.get("/personas", {
        params: { search: q, estado: 1, limit: 30 },
      });
      setPersonaOptions(data.items || []);
    } catch {
      // ignorar
    }
  };

  const handleAddJugador = async () => {
    if (!selectedPersona) return;
    setError("");
    try {
      const { data } = await apiClient.post(`/planilla/partido/${partidoId}/jugadores`, {
        personaId: selectedPersona.id,
        nroCamiseta: Number(nroCamiseta || 0),
      });
      setPartido(data.partido);
      setJugadores(data.jugadores || []);
      setHistorial(data.historial || []);
      setPrevPartidoId(data.prevPartidoId || null);
      setNextPartidoId(data.nextPartidoId || null);
      setSelectedPersona(null);
      setNroCamiseta(0);
    } catch (err) {
      setError(err.response?.data?.error || "No se pudo agregar el jugador");
    }
  };

  const openEdit = (j) => {
    setEditItem(j);
    setStatsForm({
      nroCamiseta: j.nroCamiseta ?? 0,
      gol: j.gol ?? 0,
      amarilla: j.amarilla ?? 0,
      azul: j.azul ?? 0,
      falta: j.falta ?? 0,
      suspendido: j.suspendido ?? 0,
      fechasSuspension: j.fechasSuspension ?? 0,
      capitan: Boolean(j.capitan),
      ptInicio: j.ptInicio ?? 0,
      ptFin: j.ptFin ?? 0,
      stInicio: j.stInicio ?? 0,
      stFin: j.stFin ?? 0,
    });
  };

  const handleSaveStats = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    setError("");
    try {
      const { data } = await apiClient.put(
        `/planilla/partido/${partidoId}/jugadores/${editItem.plantelId}`,
        statsForm
      );
      setPartido(data.partido);
      setJugadores(data.jugadores || []);
      setHistorial(data.historial || []);
      setPrevPartidoId(data.prevPartidoId || null);
      setNextPartidoId(data.nextPartidoId || null);
      setEditItem(null);
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando estadísticas");
    }
  };

  const handleRemove = async (j) => {
    if (!window.confirm(`¿Quitar a ${j.apellido}, ${j.nombre} de la planilla?`)) return;
    setError("");
    try {
      const { data } = await apiClient.delete(
        `/planilla/partido/${partidoId}/jugadores/${j.plantelId}`
      );
      setPartido(data.partido);
      setJugadores(data.jugadores || []);
      setHistorial(data.historial || []);
      setPrevPartidoId(data.prevPartidoId || null);
      setNextPartidoId(data.nextPartidoId || null);
    } catch (err) {
      setError(err.response?.data?.error || "Error quitando jugador");
    }
  };

  const paginated = jugadores.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Button
          component={RouterLink}
          to={partido ? `/torneos/${partido.torneoId}` : "/torneos"}
          startIcon={<ArrowLeft size={16} />}
          variant="outlined"
          size="small"
        >
          Volver al Torneo
        </Button>
        {partido && (
          <Chip
            label={partido.cerrado === 1 ? "Partido Cerrado" : "Partido Abierto"}
            color={partido.cerrado === 1 ? "success" : "warning"}
          />
        )}
      </Stack>

      {partido && (
        <Paper
          variant="outlined"
          sx={{
            overflow: "hidden",
            borderRadius: 2.5,
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              background: "linear-gradient(135deg, #1E5699 0%, #163e70 60%, #D92736 100%)",
              color: "#fff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
            }}
          >
            <IconButton
              size="small"
              disabled={!prevPartidoId}
              component={prevPartidoId ? RouterLink : "button"}
              to={prevPartidoId ? `/partidos/${prevPartidoId}` : undefined}
              sx={{ color: "#fff", "&.Mui-disabled": { color: "rgba(255,255,255,0.35)" } }}
            >
              <ChevronLeft size={20} />
            </IconButton>
            <Box textAlign="center" flex={1}>
              <Typography variant="subtitle1" fontWeight={900} letterSpacing={0.8}>
                FECHA N° {String(partido.fechaNro).padStart(2, "0")} | {partido.fecha}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 600, display: "block" }}>
                {partido.tipoCategoriaNombre} · {partido.torneoNombre} ({partido.torneoFecha})
              </Typography>
            </Box>
            <IconButton
              size="small"
              disabled={!nextPartidoId}
              component={nextPartidoId ? RouterLink : "button"}
              to={nextPartidoId ? `/partidos/${nextPartidoId}` : undefined}
              sx={{ color: "#fff", "&.Mui-disabled": { color: "rgba(255,255,255,0.35)" } }}
            >
              <ChevronRight size={20} />
            </IconButton>
          </Box>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            spacing={{ xs: 2, sm: 5 }}
            sx={{ py: 2.5, px: 2 }}
          >
            <Stack alignItems="center" spacing={0.75} sx={{ width: { xs: 100, sm: 160 } }}>
              <Avatar
                variant="square"
                src={
                  partido.equipoLocalId === 1
                    ? "/escudo.png"
                    : partido.localEscudo
                    ? apiUrl(`escudos/${partido.localEscudo}`)
                    : undefined
                }
                alt={partido.equipoLocalNombre}
                sx={{ width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 }, bgcolor: "transparent" }}
                imgProps={{ style: { objectFit: "contain" } }}
              >
                {partido.equipoLocalNombre?.[0]}
              </Avatar>
              <Typography variant="subtitle2" fontWeight={700} textAlign="center">
                {partido.equipoLocalNombre}
              </Typography>
            </Stack>

            <Stack alignItems="center" spacing={0.75}>
              <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: 2 }}>
                {partido.golesLocal} - {partido.golesVisitante}
              </Typography>
              {historial.length > 0 && (() => {
                let g = 0, e = 0, p = 0;
                for (const h of historial) {
                  const talleresLocal = h.equipoLocalId === 1 || h.equipoLocalId === 2;
                  const gf = talleresLocal ? h.golesLocal : h.golesVisitante;
                  const gc = talleresLocal ? h.golesVisitante : h.golesLocal;
                  if (gf > gc) g++;
                  else if (gf === gc) e++;
                  else p++;
                }
                const histColor = g > p ? "success" : g < p ? "error" : "warning";
                return (
                  <Button
                    size="small"
                    variant="outlined"
                    color={histColor}
                    startIcon={<History size={15} />}
                    onClick={() => setHistOpen(true)}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 5 }}
                  >
                    Historial: {g}G · {e}E · {p}P
                  </Button>
                );
              })()}
            </Stack>

            <Stack alignItems="center" spacing={0.75} sx={{ width: { xs: 100, sm: 160 } }}>
              <Avatar
                variant="square"
                src={
                  partido.equipoVisitanteId === 1
                    ? "/escudo.png"
                    : partido.visitanteEscudo
                    ? apiUrl(`escudos/${partido.visitanteEscudo}`)
                    : undefined
                }
                alt={partido.equipoVisitanteNombre}
                sx={{ width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 }, bgcolor: "transparent" }}
                imgProps={{ style: { objectFit: "contain" } }}
              >
                {partido.equipoVisitanteNombre?.[0]}
              </Avatar>
              <Typography variant="subtitle2" fontWeight={700} textAlign="center">
                {partido.equipoVisitanteNombre}
              </Typography>
            </Stack>
          </Stack>
        </Paper>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      {canWrite && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
            <Autocomplete
              size="small"
              sx={{ width: { xs: "100%", sm: "auto" }, minWidth: { sm: 280 }, flexGrow: 1 }}
              options={personaOptions}
              value={selectedPersona}
              onChange={(_, val) => setSelectedPersona(val)}
              onInputChange={(_, val) => handleSearchPersonas(val)}
              getOptionLabel={(o) => `${o.apellido}, ${o.nombre} (${o.documento || "s/DNI"})`}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(params) => <TextField {...params} label="Agregar jugador a la planilla" />}
            />
            <TextField
              label="Nº Camiseta"
              type="number"
              size="small"
              sx={{ width: { xs: "100%", sm: 120 } }}
              value={nroCamiseta}
              onChange={(e) => setNroCamiseta(e.target.value)}
            />
            <Button
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={handleAddJugador}
              disabled={!selectedPersona}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Agregar
            </Button>
          </Stack>
        </Paper>
      )}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nº</TableCell>
              <TableCell>Jugador</TableCell>
              <TableCell align="center">Gol</TableCell>
              <TableCell align="center">Amarilla</TableCell>
              <TableCell align="center">Azul</TableCell>
              <TableCell align="center">Faltas</TableCell>
              <TableCell align="center">Susp.</TableCell>
              {canWrite && <TableCell align="right">Acciones</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((j) => (
              <TableRow key={j.plantelId} hover>
                <TableCell sx={{ fontWeight: 700 }}>{j.nroCamiseta}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {j.apellido}, {j.nombre}
                </TableCell>
                <TableCell align="center">{j.gol}</TableCell>
                <TableCell align="center">{j.amarilla}</TableCell>
                <TableCell align="center">{j.azul}</TableCell>
                <TableCell align="center">{j.falta}</TableCell>
                <TableCell align="center">
                  {j.suspendido === 1
                    ? "Cumple Am."
                    : j.suspendido === 2
                    ? "Cumple Az."
                    : j.suspendido === 3
                    ? "Pagó"
                    : "-"}
                </TableCell>
                {canWrite && (
                  <TableCell align="right">
                    <Tooltip title="Editar estadísticas">
                      <IconButton size="small" onClick={() => openEdit(j)}>
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Quitar">
                      <IconButton size="small" color="error" onClick={() => handleRemove(j)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {paginated.length === 0 && (
              <TableRow>
                <TableCell colSpan={canWrite ? 9 : 8} align="center">
                  Sin jugadores cargados en la planilla
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={jugadores.length}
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

      <Dialog open={histOpen} onClose={() => setHistOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Historial en {partido?.tipoCategoriaNombre || "la categoría"}
        </DialogTitle>
        <DialogContent>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Torneo</TableCell>
                <TableCell align="right">Local</TableCell>
                <TableCell align="center">Resultado</TableCell>
                <TableCell>Visitante</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {historial.map((h) => {
                const talleresLocal = h.equipoLocalId === 1 || h.equipoLocalId === 2;
                const gf = talleresLocal ? h.golesLocal : h.golesVisitante;
                const gc = talleresLocal ? h.golesVisitante : h.golesLocal;
                const resColor = gf > gc ? "success.main" : gf === gc ? "warning.main" : "error.main";
                const resLabel = gf > gc ? "G" : gf === gc ? "E" : "P";
                return (
                <TableRow
                  key={h.id}
                  hover
                  component={RouterLink}
                  to={`/partidos/${h.id}`}
                  onClick={() => setHistOpen(false)}
                  sx={{ textDecoration: "none", cursor: "pointer" }}
                >
                  <TableCell>{h.fecha}</TableCell>
                  <TableCell>{h.torneoNombre} ({h.torneoFecha})</TableCell>
                  <TableCell align="right" sx={{ fontWeight: h.equipoLocalId === 1 || h.equipoLocalId === 2 ? 800 : 500 }}>
                    {h.equipoLocalNombre}
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 800, color: resColor }}>
                    {h.golesLocal} - {h.golesVisitante} ({resLabel})
                  </TableCell>
                  <TableCell sx={{ fontWeight: h.equipoVisitanteId === 1 || h.equipoVisitanteId === 2 ? 800 : 500 }}>
                    {h.equipoVisitanteNombre}
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(editItem)} onClose={() => setEditItem(null)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveStats}>
          <DialogTitle>
            {editItem ? `${editItem.apellido}, ${editItem.nombre}` : "Editar Planilla"}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              {[
                ["nroCamiseta", "Nº Camiseta"],
                ["gol", "Goles"],
                ["amarilla", "Tarjetas Amarillas"],
                ["azul", "Tarjetas Azules"],
                ["falta", "Faltas"],
              ].map(([field, label]) => (
                <Grid size={{ xs: 6, sm: 4 }} key={field}>
                  <TextField
                    label={label}
                    type="number"
                    size="small"
                    fullWidth
                    value={statsForm[field]}
                    onChange={(e) =>
                      setStatsForm({ ...statsForm, [field]: Number(e.target.value) })
                    }
                  />
                </Grid>
              ))}
              {statsForm.azul > 0 && (
                <Grid size={{ xs: 6, sm: 4 }}>
                  <TextField
                    label="Fechas susp. (Azul)"
                    type="number"
                    size="small"
                    fullWidth
                    inputProps={{ min: 0 }}
                    value={statsForm.fechasSuspension ?? 0}
                    onChange={(e) =>
                      setStatsForm({ ...statsForm, fechasSuspension: Number(e.target.value) })
                    }
                  />
                </Grid>
              )}
              <Grid size={{ xs: 12 }}>
                <TextField
                  select
                  label="Estado / Sanción"
                  size="small"
                  fullWidth
                  value={statsForm.suspendido ?? 0}
                  onChange={(e) =>
                    setStatsForm({ ...statsForm, suspendido: Number(e.target.value) })
                  }
                  SelectProps={{ native: true }}
                >
                  <option value={0}>Juega normal</option>
                  <option value={1}>Cumple fecha (Amarilla)</option>
                  <option value={2}>Cumple fecha (Azul)</option>
                  <option value={3}>Juega (Pagó tarjeta)</option>
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditItem(null)} color="inherit">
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
