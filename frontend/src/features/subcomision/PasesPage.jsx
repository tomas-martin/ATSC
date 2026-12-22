import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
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
  Typography,
} from "@mui/material";
import { Pencil, Plus, Trash2 } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = {
  fecha: new Date().toISOString().slice(0, 10),
  persona: null,
  clubOrigen: null,
  clubDestino: null,
  monto: 0,
  ctaCte: false,
  ctaCte2: false,
  observacion: "",
  firma: "",
};

export const PasesPage = () => {
  const { canWrite } = useAuth();
  const [items, setItems] = useState([]);
  const [clubes, setClubes] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/subcomision/pases");
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando pases");
    }
  }, []);

  useEffect(() => {
    load();
    apiClient.get("/clubes").then(({ data }) => setClubes(data)).catch(() => {});
    apiClient.get("/personas", { params: { limit: 100 } }).then(({ data }) => setPersonas(data.items || [])).catch(() => {});
  }, [load]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      fecha: p.fecha,
      persona: { id: p.personaId, apellido: p.apellido, nombre: p.nombre },
      clubOrigen: { id: p.clubOrigenId, nombre: p.clubOrigenNombre },
      clubDestino: { id: p.clubDestinoId, nombre: p.clubDestinoNombre },
      monto: p.monto,
      ctaCte: p.ctaCte === 1,
      ctaCte2: p.ctaCte2 === 1,
      observacion: p.observacion || "",
      firma: p.firma || "",
    });
    setOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.persona || !form.clubOrigen || !form.clubDestino) return;
    setError("");
    const payload = {
      fecha: form.fecha,
      personaId: form.persona.id,
      clubOrigenId: form.clubOrigen.id,
      clubDestinoId: form.clubDestino.id,
      monto: Number(form.monto || 0),
      ctaCte: form.ctaCte ? 1 : 0,
      ctaCte2: form.ctaCte2 ? 1 : 0,
      observacion: form.observacion,
      firma: form.firma,
    };
    if (editingId) await apiClient.put(`/subcomision/pases/${editingId}`, payload);
    else await apiClient.post("/subcomision/pases", payload);
    setOpen(false);
    await load();
  };

  const handleDelete = async (p) => {
    if (!window.confirm("¿Eliminar este pase?")) return;
    await apiClient.delete(`/subcomision/pases/${p.id}`);
    await load();
  };

  const paginated = items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Pases de Jugadores
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gestión de pases entre clubes e imputación en cuenta corriente.
          </Typography>
        </Box>
        {canWrite && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openNew}>
            Nuevo pase
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Jugador</TableCell>
              <TableCell>Origen</TableCell>
              <TableCell>Destino</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell align="center">Cta Cte</TableCell>
              {canWrite && <TableCell align="right">Acciones</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>{p.fecha}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {p.apellido}, {p.nombre}
                </TableCell>
                <TableCell>{p.clubOrigenNombre}</TableCell>
                <TableCell>{p.clubDestinoNombre}</TableCell>
                <TableCell align="right">${p.monto.toLocaleString("es-AR")}</TableCell>
                <TableCell align="center">
                  <Chip
                    label={p.ctaCte === 1 && p.ctaCte2 === 1 ? "Imputado" : "No"}
                    size="small"
                    color={p.ctaCte === 1 && p.ctaCte2 === 1 ? "success" : "default"}
                    variant="outlined"
                  />
                </TableCell>
                {canWrite && (
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEdit(p)}>
                      <Pencil size={16} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(p)}>
                      <Trash2 size={16} />
                    </IconButton>
                  </TableCell>
                )}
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

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar pase" : "Nuevo pase"}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12, sm: 5 }}>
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
              <Grid size={{ xs: 12, sm: 7 }}>
                <Autocomplete
                  size="small"
                  options={personas}
                  value={form.persona}
                  onChange={(_, v) => setForm({ ...form, persona: v })}
                  getOptionLabel={(o) => `${o.apellido || ""}, ${o.nombre || ""}`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => <TextField {...params} label="Jugador" required />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  size="small"
                  options={clubes}
                  value={form.clubOrigen}
                  onChange={(_, v) => setForm({ ...form, clubOrigen: v })}
                  getOptionLabel={(o) => o.nombre || ""}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => <TextField {...params} label="Club Origen" required />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  size="small"
                  options={clubes}
                  value={form.clubDestino}
                  onChange={(_, v) => setForm({ ...form, clubDestino: v })}
                  getOptionLabel={(o) => o.nombre || ""}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => <TextField {...params} label="Club Destino" required />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Monto"
                  type="number"
                  size="small"
                  fullWidth
                  value={form.monto}
                  onChange={(e) => setForm({ ...form, monto: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Firma"
                  size="small"
                  fullWidth
                  value={form.firma}
                  onChange={(e) => setForm({ ...form, firma: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.ctaCte}
                      onChange={(e) => setForm({ ...form, ctaCte: e.target.checked })}
                    />
                  }
                  label="Imputar en Cta Cte (1)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.ctaCte2}
                      onChange={(e) => setForm({ ...form, ctaCte2: e.target.checked })}
                    />
                  }
                  label="Confirmado Cta Cte (2)"
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Observación"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  value={form.observacion}
                  onChange={(e) => setForm({ ...form, observacion: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)} color="inherit">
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
