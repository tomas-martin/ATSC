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
  Typography,
} from "@mui/material";
import { Eye, Plus, Trash2 } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export const CamisetasPage = () => {
  const { canWrite } = useAuth();
  const [items, setItems] = useState([]);
  const [tiposCat, setTiposCat] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    nombre: "",
    tipoCategoriaId: "",
    marca: "",
    sponsor: "",
    talle: "",
    fecha: new Date().toISOString().slice(0, 10),
    detalle: "",
  });

  const [detail, setDetail] = useState(null);
  const [numForm, setNumForm] = useState({ nro: 1, estado: "DISPONIBLE" });
  const [nPage, setNPage] = useState(0);
  const [nRows, setNRows] = useState(10);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/subcomision/camisetas");
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando camisetas");
    }
  }, []);

  useEffect(() => {
    load();
    apiClient.get("/catalogos/tipos-categoria").then(({ data }) => setTiposCat(data)).catch(() => {});
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    await apiClient.post("/subcomision/camisetas", {
      ...form,
      tipoCategoriaId: form.tipoCategoriaId || null,
    });
    setOpen(false);
    await load();
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`¿Eliminar juego "${c.nombre}"?`)) return;
    await apiClient.delete(`/subcomision/camisetas/${c.id}`);
    await load();
  };

  const openDetail = async (c) => {
    setNPage(0);
    const { data } = await apiClient.get(`/subcomision/camisetas/${c.id}`);
    setDetail(data);
  };

  const handleAddNum = async (e) => {
    e.preventDefault();
    if (!detail) return;
    const { data } = await apiClient.post(`/subcomision/camisetas/${detail.id}/numeros`, numForm);
    setDetail(data);
    await load();
  };

  const handleDelNum = async (numeroId) => {
    if (!detail) return;
    const { data } = await apiClient.delete(
      `/subcomision/camisetas/${detail.id}/numeros/${numeroId}`
    );
    setDetail(data);
    await load();
  };

  const paginated = items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const numeros = detail?.numeros || [];
  const paginatedNums = numeros.slice(nPage * nRows, nPage * nRows + nRows);

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Juegos de Camisetas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Control de indumentaria, marcas, talles y numeración por juego.
          </Typography>
        </Box>
        {canWrite && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Nuevo juego
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Marca</TableCell>
              <TableCell>Talle</TableCell>
              <TableCell align="right">Números</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{c.nombre}</TableCell>
                <TableCell>{c.tipoCategoriaNombre || "-"}</TableCell>
                <TableCell>{c.marca || "-"}</TableCell>
                <TableCell>{c.talle || "-"}</TableCell>
                <TableCell align="right">
                  <Chip label={c.cantNumeros} size="small" variant="outlined" />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" color="primary" onClick={() => openDetail(c)}>
                    <Eye size={16} />
                  </IconButton>
                  {canWrite && (
                    <IconButton size="small" color="error" onClick={() => handleDelete(c)}>
                      <Trash2 size={16} />
                    </IconButton>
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

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>Nuevo juego de camisetas</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Nombre"
                  size="small"
                  fullWidth
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Categoría</InputLabel>
                  <Select
                    label="Categoría"
                    value={form.tipoCategoriaId}
                    onChange={(e) => setForm({ ...form, tipoCategoriaId: e.target.value })}
                  >
                    <MenuItem value="">Sin asignar</MenuItem>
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
                  label="Marca"
                  size="small"
                  fullWidth
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="Talle"
                  size="small"
                  fullWidth
                  value={form.talle}
                  onChange={(e) => setForm({ ...form, talle: e.target.value })}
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

      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Números — {detail?.nombre}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {canWrite && (
              <Stack direction="row" spacing={1} component="form" onSubmit={handleAddNum}>
                <TextField
                  label="Nº"
                  type="number"
                  size="small"
                  sx={{ width: 90 }}
                  value={numForm.nro}
                  onChange={(e) => setNumForm({ ...numForm, nro: Number(e.target.value) })}
                />
                <TextField
                  label="Estado"
                  size="small"
                  sx={{ flexGrow: 1 }}
                  value={numForm.estado}
                  onChange={(e) => setNumForm({ ...numForm, estado: e.target.value })}
                />
                <Button type="submit" variant="contained" size="small">
                  Agregar
                </Button>
              </Stack>
            )}

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nº</TableCell>
                    <TableCell>Estado</TableCell>
                    {canWrite && <TableCell align="right">Quitar</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedNums.map((n) => (
                    <TableRow key={n.numeroId}>
                      <TableCell sx={{ fontWeight: 700 }}>{n.nro}</TableCell>
                      <TableCell>{n.estado}</TableCell>
                      {canWrite && (
                        <TableCell align="right">
                          <IconButton size="small" color="error" onClick={() => handleDelNum(n.numeroId)}>
                            <Trash2 size={15} />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={numeros.length}
                page={nPage}
                onPageChange={(_, p) => setNPage(p)}
                rowsPerPage={nRows}
                onRowsPerPageChange={(e) => {
                  setNRows(parseInt(e.target.value, 10));
                  setNPage(0);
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
