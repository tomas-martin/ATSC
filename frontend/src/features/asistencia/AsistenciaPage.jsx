import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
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
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Pencil, Plus, Trash2, UserCheck } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export const AsistenciaPage = () => {
  const { canWrite, isAdmin } = useAuth();
  const [tab, setTab] = useState(0);
  const [tiposCat, setTiposCat] = useState([]);
  const [error, setError] = useState("");

  // Tab 0: Planillas
  const [items, setItems] = useState([]);
  const [tipoFiltro, setTipoFiltro] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    tipoCategoriaId: "",
    fecha: new Date().toISOString().slice(0, 10),
    horaInicio: "20:00",
  });

  // Modal tomar asistencia
  const [detail, setDetail] = useState(null);
  const [personaOpts, setPersonaOpts] = useState([]);
  const [selPersona, setSelPersona] = useState(null);
  const [jPage, setJPage] = useState(0);
  const [jRows, setJRows] = useState(10);

  // Tab 1: Control anual
  const [repAnio, setRepAnio] = useState(new Date().getFullYear());
  const [repCat, setRepCat] = useState("all");
  const [repRows, setRepRows] = useState([]);
  const [rPage, setRPage] = useState(0);
  const [rRows, setRRows] = useState(10);

  const loadList = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/asistencia", {
        params: { tipoCategoriaId: tipoFiltro },
      });
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando planillas");
    }
  }, [tipoFiltro]);

  const loadReporte = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/asistencia/reporte/mensual", {
        params: { anio: repAnio, tipoCategoriaId: repCat },
      });
      setRepRows(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando reporte mensual");
    }
  }, [repAnio, repCat]);

  useEffect(() => {
    apiClient
      .get("/catalogos/tipos-categoria")
      .then(({ data }) => setTiposCat(data.filter((c) => c.id < 6 || c.id > 10)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (tab === 1) loadReporte();
  }, [tab, loadReporte]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await apiClient.put(`/asistencia/${editingId}`, form);
      } else {
        await apiClient.post("/asistencia", form);
      }
      setFormOpen(false);
      await loadList();
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando planilla");
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`¿Eliminar planilla del ${row.fecha}?`)) return;
    await apiClient.delete(`/asistencia/${row.id}`);
    await loadList();
  };

  const openDetail = async (row) => {
    setJPage(0);
    setSelPersona(null);
    const { data } = await apiClient.get(`/asistencia/${row.id}`);
    setDetail(data);
    const { data: pData } = await apiClient.get("/personas", { params: { estado: 1, limit: 50 } });
    setPersonaOpts(pData.items || []);
  };

  const searchPersonas = async (q) => {
    if (!q || q.length < 2) return;
    const { data } = await apiClient.get("/personas", {
      params: { search: q, estado: 1, limit: 30 },
    });
    setPersonaOpts(data.items || []);
  };

  const handleAddPresente = async () => {
    if (!detail || !selPersona) return;
    const { data } = await apiClient.post(`/asistencia/${detail.id}/jugadores`, {
      personaId: selPersona.id,
    });
    setDetail(data);
    setSelPersona(null);
    await loadList();
  };

  const handleRemovePresente = async (personaId) => {
    if (!detail) return;
    const { data } = await apiClient.delete(`/asistencia/${detail.id}/jugadores/${personaId}`);
    setDetail(data);
    await loadList();
  };

  const paginated = items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const presentes = detail?.jugadores || [];
  const paginatedPresentes = presentes.slice(jPage * jRows, jPage * jRows + jRows);
  const paginatedRep = repRows.slice(rPage * rRows, rPage * rRows + rRows);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Asistencia a Entrenamientos
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Registro de presentes por categoría y control mensual cruzado con cuotas.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label="Planillas" />
          <Tab label="Control Anual / Cuotas" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={1}>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Categoría</InputLabel>
              <Select
                label="Categoría"
                value={tipoFiltro}
                onChange={(e) => {
                  setTipoFiltro(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="all">Todas</MenuItem>
                {tiposCat.map((tc) => (
                  <MenuItem key={tc.id} value={String(tc.id)}>
                    {tc.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {canWrite && (
              <Button
                variant="contained"
                startIcon={<Plus size={16} />}
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    tipoCategoriaId: tiposCat[0]?.id || "",
                    fecha: new Date().toISOString().slice(0, 10),
                    horaInicio: "20:00",
                  });
                  setFormOpen(true);
                }}
              >
                Nueva planilla
              </Button>
            )}
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Hora</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell align="right">Presentes</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{r.fecha}</TableCell>
                    <TableCell>{r.horaInicio || "-"}</TableCell>
                    <TableCell>{r.tipoCategoriaNombre}</TableCell>
                    <TableCell align="right">
                      <Chip label={r.cantJugadores} size="small" color="primary" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Tomar asistencia">
                        <IconButton size="small" color="primary" onClick={() => openDetail(r)}>
                          <UserCheck size={16} />
                        </IconButton>
                      </Tooltip>
                      {canWrite && (
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setEditingId(r.id);
                              setForm({
                                tipoCategoriaId: r.tipoCategoriaId,
                                fecha: r.fecha,
                                horaInicio: r.horaInicio,
                              });
                              setFormOpen(true);
                            }}
                          >
                            <Pencil size={16} />
                          </IconButton>
                        </Tooltip>
                      )}
                      {isAdmin && (
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => handleDelete(r)}>
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={items.length}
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
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
            <TextField
              label="Año"
              type="number"
              size="small"
              sx={{ width: { xs: "100%", sm: 100 } }}
              value={repAnio}
              onChange={(e) => {
                setRepAnio(Number(e.target.value));
                setRPage(0);
              }}
            />
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
              <InputLabel>Categoría</InputLabel>
              <Select
                label="Categoría"
                value={repCat}
                onChange={(e) => {
                  setRepCat(e.target.value);
                  setRPage(0);
                }}
              >
                <MenuItem value="all">Todas</MenuItem>
                {tiposCat.map((tc) => (
                  <MenuItem key={tc.id} value={String(tc.id)}>
                    {tc.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Jugador</TableCell>
                  {MESES_CORTOS.map((m) => (
                    <TableCell key={m} align="center">
                      {m}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRep.map((r) => (
                  <TableRow key={r.personaId} hover>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {r.apellido}, {r.nombre}
                    </TableCell>
                    {MESES_CORTOS.map((_, idx) => {
                      const cell = r.meses[idx + 1];
                      return (
                        <TableCell key={idx} align="center">
                          {cell?.asistencias > 0 ? (
                            <Chip
                              label={cell.asistencias}
                              size="small"
                              color={cell.pago ? "success" : "error"}
                              variant={cell.pago ? "filled" : "outlined"}
                            />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={repRows.length}
              page={rPage}
              onPageChange={(_, p) => setRPage(p)}
              rowsPerPage={rRows}
              onRowsPerPageChange={(e) => {
                setRRows(parseInt(e.target.value, 10));
                setRPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Filas:"
            />
          </TableContainer>
        </Stack>
      )}

      {/* Modal ABM Planilla */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar planilla" : "Nueva planilla"}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Categoría</InputLabel>
                  <Select
                    label="Categoría"
                    value={form.tipoCategoriaId}
                    onChange={(e) => setForm({ ...form, tipoCategoriaId: e.target.value })}
                  >
                    {tiposCat.map((tc) => (
                      <MenuItem key={tc.id} value={tc.id}>
                        {tc.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Fecha"
                  type="date"
                  size="small"
                  fullWidth
                  required
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Hora inicio"
                  size="small"
                  fullWidth
                  value={form.horaInicio}
                  onChange={(e) => setForm({ ...form, horaInicio: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)} color="inherit">
              Cancelar
            </Button>
            <Button type="submit" variant="contained">
              Guardar
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Modal Tomar Asistencia */}
      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Presentes — {detail?.tipoCategoriaNombre} ({detail?.fecha})
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {canWrite && (
              <Stack direction="row" spacing={1}>
                <Autocomplete
                  size="small"
                  sx={{ flexGrow: 1 }}
                  options={personaOpts}
                  value={selPersona}
                  onChange={(_, v) => setSelPersona(v)}
                  onInputChange={(_, v) => searchPersonas(v)}
                  getOptionLabel={(o) => `${o.apellido}, ${o.nombre} (${o.documento || "s/DNI"})`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => <TextField {...params} label="Agregar jugador presente" />}
                />
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleAddPresente}
                  disabled={!selPersona}
                >
                  Agregar
                </Button>
              </Stack>
            )}

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Jugador</TableCell>
                    <TableCell>DNI</TableCell>
                    {canWrite && <TableCell align="right">Quitar</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedPresentes.map((j) => (
                    <TableRow key={j.personaId}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {j.apellido}, {j.nombre}
                      </TableCell>
                      <TableCell>{j.documento}</TableCell>
                      {canWrite && (
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemovePresente(j.personaId)}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {paginatedPresentes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={canWrite ? 3 : 2} align="center">
                        Sin presentes cargados
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={presentes.length}
                page={jPage}
                onPageChange={(_, p) => setJPage(p)}
                rowsPerPage={jRows}
                onRowsPerPageChange={(e) => {
                  setJRows(parseInt(e.target.value, 10));
                  setJPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage="Filas:"
              />
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetail(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
