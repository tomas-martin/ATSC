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
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import apiClient from "../../api/client";

export const EquiposPage = () => {
  const [equipos, setEquipos] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [nombre, setNombre] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (q = "") => {
    setError("");
    try {
      const { data } = await apiClient.get("/equipos", { params: q ? { search: q } : {} });
      setEquipos(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando equipos");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditingId(null);
    setNombre("");
    setDialogOpen(true);
  };

  const openEdit = (eq) => {
    setEditingId(eq.id);
    setNombre(eq.nombre);
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await apiClient.put(`/equipos/${editingId}`, { nombre });
      } else {
        await apiClient.post("/equipos", { nombre });
      }
      setDialogOpen(false);
      await load(search);
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando equipo");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eq) => {
    if (!window.confirm(`¿Eliminar el equipo "${eq.nombre}"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/equipos/${eq.id}`);
      await load(search);
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando equipo");
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Equipos
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Catálogo de equipos participantes para vincular con clubes y torneos.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="space-between">
        <Stack
          direction="row"
          spacing={1}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            load(search);
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar equipo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
          />
          <Button type="submit" variant="outlined" startIcon={<Search size={16} />}>
            Buscar
          </Button>
        </Stack>

        <Button variant="contained" startIcon={<Plus size={16} />} onClick={openNew}>
          Nuevo equipo
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {equipos.map((eq) => (
              <TableRow key={eq.id} hover>
                <TableCell>{eq.id}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{eq.nombre}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => openEdit(eq)}>
                    <Pencil size={16} />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(eq)}>
                    <Trash2 size={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar equipo" : "Nuevo equipo"}</DialogTitle>
          <DialogContent>
            <TextField
              label="Nombre del equipo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              inputProps={{ maxLength: 40 }}
              required
              fullWidth
              sx={{ mt: 1 }}
            />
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
