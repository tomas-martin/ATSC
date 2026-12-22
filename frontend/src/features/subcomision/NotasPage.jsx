import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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

export const NotasPage = () => {
  const { canWrite } = useAuth();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    nombre: "",
    detalle: "",
  });

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/subcomision/notas");
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando notas");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) await apiClient.put(`/subcomision/notas/${editingId}`, form);
    else await apiClient.post("/subcomision/notas", form);
    setOpen(false);
    await load();
  };

  const handleDelete = async (n) => {
    if (!window.confirm(`¿Eliminar nota "${n.nombre}"?`)) return;
    await apiClient.delete(`/subcomision/notas/${n.id}`);
    await load();
  };

  const paginated = items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Subcomisión — Notas y Actas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registro de comunicaciones y resoluciones de la subcomisión.
          </Typography>
        </Box>
        {canWrite && (
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => {
              setEditingId(null);
              setForm({ fecha: new Date().toISOString().slice(0, 10), nombre: "", detalle: "" });
              setOpen(true);
            }}
          >
            Nueva nota
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Asunto</TableCell>
              <TableCell>Detalle</TableCell>
              <TableCell>Usuario</TableCell>
              {canWrite && <TableCell align="right">Acciones</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((n) => (
              <TableRow key={n.id} hover>
                <TableCell>{n.fecha}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{n.nombre}</TableCell>
                <TableCell>{n.detalle}</TableCell>
                <TableCell>{n.usuLogin}</TableCell>
                {canWrite && (
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setEditingId(n.id);
                        setForm({ fecha: n.fecha, nombre: n.nombre, detalle: n.detalle });
                        setOpen(true);
                      }}
                    >
                      <Pencil size={16} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(n)}>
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
          <DialogTitle>{editingId ? "Editar nota" : "Nueva nota"}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Fecha"
                type="date"
                size="small"
                required
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Asunto"
                size="small"
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
              <TextField
                label="Detalle"
                size="small"
                required
                multiline
                rows={3}
                value={form.detalle}
                onChange={(e) => setForm({ ...form, detalle: e.target.value })}
              />
            </Stack>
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
