import { useCallback, useEffect, useState } from "react";
import {
  Alert,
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
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = {
  nombre: "",
  tipoCategoriaId: "",
  clase: "",
  hasta: "",
  torneo: "",
  detalle: "",
  estado: 1,
};

const ORIGEN_LABEL = { 0: "PROPIO", 1: "LIBRE", 2: "PASE" };

export const CategoriasPage = () => {
  const { canWrite, isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [tiposCat, setTiposCat] = useState([]);
  const [puestos, setPuestos] = useState([]);

  const [search, setSearch] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Plantel modal
  const [plantelCat, setPlantelCat] = useState(null);
  const [candidatos, setCandidatos] = useState([]);
  const [candSearch, setCandSearch] = useState("");
  const [selPersonaId, setSelPersonaId] = useState("");
  const [selPuestoId, setSelPuestoId] = useState("");
  const [selOrigen, setSelOrigen] = useState(0);
  const [jPage, setJPage] = useState(0);
  const [jRowsPerPage, setJRowsPerPage] = useState(10);

  const loadCategorias = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/categorias", {
        params: { search: search || undefined, tipoCategoriaId: tipoFiltro },
      });
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando categorías");
    }
  }, [search, tipoFiltro]);

  useEffect(() => {
    apiClient.get("/catalogos/tipos-categoria").then(({ data }) => setTiposCat(data)).catch(() => {});
    apiClient.get("/catalogos/puestos").then(({ data }) => setPuestos(data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadCategorias();
  }, [loadCategorias]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      nombre: cat.nombre,
      tipoCategoriaId: cat.tipoCategoriaId || "",
      clase: cat.clase,
      hasta: cat.hasta,
      torneo: cat.torneo,
      detalle: cat.detalle,
      estado: cat.estado,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await apiClient.put(`/categorias/${editingId}`, form);
      } else {
        await apiClient.post("/categorias", form);
      }
      setDialogOpen(false);
      await loadCategorias();
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando categoría");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/categorias/${cat.id}`);
      await loadCategorias();
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando categoría");
    }
  };

  const openPlantel = async (cat) => {
    setError("");
    setJPage(0);
    setSelPersonaId("");
    try {
      const [{ data: detail }, { data: cands }] = await Promise.all([
        apiClient.get(`/categorias/${cat.id}`),
        apiClient.get(`/categorias/${cat.id}/candidatos`),
      ]);
      setPlantelCat(detail);
      setCandidatos(cands);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando plantel");
    }
  };

  const searchCandidatos = async () => {
    if (!plantelCat) return;
    const { data } = await apiClient.get(`/categorias/${plantelCat.id}/candidatos`, {
      params: { search: candSearch },
    });
    setCandidatos(data);
  };

  const handleAddJugador = async () => {
    if (!plantelCat || !selPersonaId) return;
    const { data } = await apiClient.post(`/categorias/${plantelCat.id}/jugadores`, {
      personaId: Number(selPersonaId),
      puestoId: selPuestoId ? Number(selPuestoId) : null,
      jugadorOrigen: Number(selOrigen),
    });
    setPlantelCat(data);
    setSelPersonaId("");
    await searchCandidatos();
  };

  const handleRemoveJugador = async (personaId) => {
    if (!plantelCat) return;
    const { data } = await apiClient.delete(`/categorias/${plantelCat.id}/jugadores/${personaId}`);
    setPlantelCat(data);
    await searchCandidatos();
  };

  const paginatedItems = items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const jugadores = plantelCat?.jugadores || [];
  const paginatedJugadores = jugadores.slice(jPage * jRowsPerPage, jPage * jRowsPerPage + jRowsPerPage);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Categorías y Planteles
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Conformación de categorías, rangos de clase y jugadores asignados.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="space-between">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(0);
            loadCategorias();
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar categoría o torneo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Tipo</InputLabel>
            <Select
              label="Tipo"
              value={tipoFiltro}
              onChange={(e) => {
                setTipoFiltro(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="all">Todos</MenuItem>
              {tiposCat.map((tc) => (
                <MenuItem key={tc.id} value={String(tc.id)}>
                  {tc.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="submit" variant="outlined" startIcon={<Search size={16} />}>
            Buscar
          </Button>
        </Stack>

        {canWrite && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openNew}>
            Nueva categoría
          </Button>
        )}
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Clase</TableCell>
              <TableCell>Torneo</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{c.nombre}</TableCell>
                <TableCell>{c.tipoCategoriaNombre || "-"}</TableCell>
                <TableCell>{c.clase ? `${c.clase}${c.hasta ? ` - ${c.hasta}` : ""}` : "-"}</TableCell>
                <TableCell>{c.torneo || "-"}</TableCell>
                <TableCell>
                  <Chip
                    label={c.estado === 1 ? "Activa" : "Inactiva"}
                    color={c.estado === 1 ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Plantel de jugadores">
                    <IconButton size="small" color="primary" onClick={() => openPlantel(c)}>
                      <Users size={16} />
                    </IconButton>
                  </Tooltip>
                  {canWrite && (
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => openEdit(c)}>
                        <Pencil size={16} />
                      </IconButton>
                    </Tooltip>
                  )}
                  {isAdmin && (
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => handleDelete(c)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {paginatedItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Sin categorías
                </TableCell>
              </TableRow>
            )}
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

      {/* Modal ABM Categoría */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar categoría" : "Nueva categoría"}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Nombre"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small" required>
                  <InputLabel>Tipo de categoría</InputLabel>
                  <Select
                    label="Tipo de categoría"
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
                  label="Clase desde (año)"
                  value={form.clase}
                  onChange={(e) => setForm({ ...form, clase: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Clase hasta (año)"
                  value={form.hasta}
                  onChange={(e) => setForm({ ...form, hasta: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Torneo"
                  value={form.torneo}
                  onChange={(e) => setForm({ ...form, torneo: e.target.value })}
                  fullWidth
                  size="small"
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
                    <MenuItem value={1}>Activa</MenuItem>
                    <MenuItem value={0}>Inactiva</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Detalle"
                  value={form.detalle}
                  onChange={(e) => setForm({ ...form, detalle: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
            </Grid>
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

      {/* Modal Plantel */}
      <Dialog open={Boolean(plantelCat)} onClose={() => setPlantelCat(null)} maxWidth="md" fullWidth>
        <DialogTitle>Plantel — {plantelCat?.nombre}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {canWrite && (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }} flexWrap="wrap" useFlexGap>
                  <TextField
                    size="small"
                    placeholder="Filtrar candidato..."
                    value={candSearch}
                    onChange={(e) => setCandSearch(e.target.value)}
                  />
                  <Button size="small" variant="outlined" onClick={searchCandidatos}>
                    Filtrar
                  </Button>
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
                    <InputLabel>Jugador</InputLabel>
                    <Select
                      label="Jugador"
                      value={selPersonaId}
                      onChange={(e) => setSelPersonaId(e.target.value)}
                    >
                      {candidatos.map((c) => (
                        <MenuItem key={c.id} value={c.id}>
                          {c.apellido}, {c.nombre} ({c.clase || c.documento})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Puesto</InputLabel>
                    <Select
                      label="Puesto"
                      value={selPuestoId}
                      onChange={(e) => setSelPuestoId(e.target.value)}
                    >
                      <MenuItem value="">Sin puesto</MenuItem>
                      {puestos.map((pu) => (
                        <MenuItem key={pu.id} value={pu.id}>
                          {pu.nombre}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 110 }}>
                    <InputLabel>Origen</InputLabel>
                    <Select
                      label="Origen"
                      value={selOrigen}
                      onChange={(e) => setSelOrigen(Number(e.target.value))}
                    >
                      <MenuItem value={0}>PROPIO</MenuItem>
                      <MenuItem value={1}>LIBRE</MenuItem>
                      <MenuItem value={2}>PASE</MenuItem>
                    </Select>
                  </FormControl>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Plus size={15} />}
                    onClick={handleAddJugador}
                    disabled={!selPersonaId}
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
                    <TableCell>Jugador</TableCell>
                    <TableCell>DNI</TableCell>
                    <TableCell>Puesto</TableCell>
                    <TableCell>Origen</TableCell>
                    {canWrite && <TableCell align="right">Quitar</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedJugadores.map((j) => (
                    <TableRow key={j.personaId}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {j.apellido}, {j.nombre}
                      </TableCell>
                      <TableCell>{j.documento}</TableCell>
                      <TableCell>{j.puestoNombre || "-"}</TableCell>
                      <TableCell>{ORIGEN_LABEL[j.jugadorOrigen] ?? "PROPIO"}</TableCell>
                      {canWrite && (
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveJugador(j.personaId)}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {paginatedJugadores.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={canWrite ? 5 : 4} align="center">
                        Sin jugadores asignados
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={jugadores.length}
                page={jPage}
                onPageChange={(_, p) => setJPage(p)}
                rowsPerPage={jRowsPerPage}
                onRowsPerPageChange={(e) => {
                  setJRowsPerPage(parseInt(e.target.value, 10));
                  setJPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage="Filas:"
              />
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlantelCat(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
