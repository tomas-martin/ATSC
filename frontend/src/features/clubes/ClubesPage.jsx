import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { ExternalLink, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { RivalHistoricoDialog } from "./RivalHistoricoDialog";

const EMPTY_FORM = { nombre: "", direccion: "", equipos: [] };

function buildMapsUrl(direccion) {
  const val = String(direccion || "").trim();
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(val)}`;
}

export const ClubesPage = () => {
  const { canWrite, isAdmin } = useAuth();
  const [clubes, setClubes] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [rivalEquipo, setRivalEquipo] = useState(null);

  const loadClubes = useCallback(async (q = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.get("/clubes", { params: q ? { search: q } : {} });
      setClubes(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando clubes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClubes();
    apiClient.get("/equipos").then(({ data }) => setEquipos(data)).catch(() => {});
  }, [loadClubes]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (club) => {
    setEditingId(club.id);
    setForm({
      nombre: club.nombre,
      direccion: club.direccion,
      equipos: club.equipos || [],
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        nombre: form.nombre,
        direccion: form.direccion,
        equiposIds: form.equipos.map((eq) => eq.id),
      };
      if (editingId) {
        await apiClient.put(`/clubes/${editingId}`, payload);
      } else {
        await apiClient.post("/clubes", payload);
      }
      setDialogOpen(false);
      await loadClubes(search);
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando club");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (club) => {
    if (!window.confirm(`¿Eliminar el club "${club.nombre}"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/clubes/${club.id}`);
      await loadClubes(search);
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando club");
    }
  };

  const paginated = clubes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Clubes y Sedes
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Directorio de clubes participantes, ubicación en Google Maps y equipos (hacé clic en un equipo para ver el historial vs. Talleres).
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
            setPage(0);
            loadClubes(search);
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar club o ubicación..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
          />
          <Button type="submit" variant="outlined" startIcon={<Search size={16} />}>
            Buscar
          </Button>
        </Stack>

        {canWrite && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={openNew}>
            Nuevo club
          </Button>
        )}
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Club</TableCell>
              <TableCell>Ubicación (Google Maps)</TableCell>
              <TableCell>Equipos y Escudos</TableCell>
              {canWrite && <TableCell align="right">Acciones</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((c) => {
              const mapsUrl = buildMapsUrl(c.direccion);
              return (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{c.nombre}</TableCell>
                  <TableCell>
                    {mapsUrl ? (
                      <Button
                        component="a"
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        variant="outlined"
                        startIcon={<MapPin size={14} />}
                        endIcon={<ExternalLink size={12} />}
                        sx={{ textTransform: "none" }}
                      >
                        Ver en Maps
                      </Button>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Sin ubicación
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {c.equipos?.map((eq) => (
                        <Tooltip key={eq.id} title={`Ver historial Talleres vs. ${eq.nombre}`}>
                          <Chip
                            avatar={
                              <Avatar
                                src={eq.escudo ? apiUrl(`escudos/${eq.escudo}`) : undefined}
                                alt={eq.nombre}
                              >
                                {eq.nombre?.[0]}
                              </Avatar>
                            }
                            label={eq.nombre}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => setRivalEquipo(eq)}
                          />
                        </Tooltip>
                      ))}
                    </Stack>
                  </TableCell>
                  {canWrite && (
                    <TableCell align="right">
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => openEdit(c)}>
                          <Pencil size={16} />
                        </IconButton>
                      </Tooltip>
                      {isAdmin && (
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => handleDelete(c)}>
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {!loading && paginated.length === 0 && (
              <TableRow>
                <TableCell colSpan={canWrite ? 4 : 3} align="center">
                  No se encontraron clubes
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={clubes.length}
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

      <RivalHistoricoDialog
        open={Boolean(rivalEquipo)}
        equipo={rivalEquipo}
        onClose={() => setRivalEquipo(null)}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar club" : "Nuevo club"}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Nombre del club"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                inputProps={{ maxLength: 40 }}
                required
                fullWidth
              />
              <TextField
                label="Ubicación / Link Google Maps"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                inputProps={{ maxLength: 500 }}
                multiline
                rows={2}
                fullWidth
              />
              <Autocomplete
                multiple
                options={equipos}
                value={form.equipos}
                isOptionEqualToValue={(opt, val) => opt.id === val.id}
                getOptionLabel={(opt) => opt.nombre || ""}
                onChange={(_, val) => setForm({ ...form, equipos: val })}
                renderInput={(params) => (
                  <TextField {...params} label="Equipos vinculados" placeholder="Seleccionar equipos" />
                )}
              />
            </Stack>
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
