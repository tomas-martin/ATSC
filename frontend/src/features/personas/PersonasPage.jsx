import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  FormControl,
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
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import apiClient, { apiUrl } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { PersonaDialog } from "./PersonaDialog";

export const PersonasPage = () => {
  const { canWrite, isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("1");
  const [tipoPersonaId, setTipoPersonaId] = useState("all");
  const [tiposPersona, setTiposPersona] = useState([]);

  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const loadPersonas = useCallback(
    async (nextPage = page, nextLimit = rowsPerPage) => {
      setError("");
      try {
        const { data } = await apiClient.get("/personas", {
          params: {
            search: search || undefined,
            estado,
            tipoPersonaId,
            page: nextPage + 1,
            limit: nextLimit,
          },
        });
        setItems(data.items);
        setTotal(data.total);
      } catch (err) {
        setError(err.response?.data?.error || "Error cargando personas");
      }
    },
    [search, estado, tipoPersonaId, page, rowsPerPage]
  );

  useEffect(() => {
    apiClient.get("/catalogos/tipos-persona").then(({ data }) => setTiposPersona(data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadPersonas();
  }, [loadPersonas]);

  const handleDelete = async (p) => {
    if (!window.confirm(`¿Eliminar a "${p.completo || p.apellido}"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/personas/${p.id}`);
      await loadPersonas();
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando persona");
    }
  };

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Personas y Habilitación Anual
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Padrón de jugadores, cuerpo técnico, roles y documentación habilitante.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="space-between" alignItems={{ md: "center" }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ flex: 1, width: "100%" }}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(0);
            loadPersonas(0, rowsPerPage);
          }}
        >
          <TextField
            size="small"
            placeholder="Apellido, nombre o DNI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 2, minWidth: 180 }}
          />
          <FormControl size="small" sx={{ flex: 1, minWidth: 130 }}>
            <InputLabel>Estado</InputLabel>
            <Select label="Estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPage(0); }}>
              <MenuItem value="all">Todos</MenuItem>
              <MenuItem value="1">Activos</MenuItem>
              <MenuItem value="0">Inactivos</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ flex: 1, minWidth: 160 }}>
            <InputLabel>Tipo</InputLabel>
            <Select
              label="Tipo"
              value={tipoPersonaId}
              onChange={(e) => { setTipoPersonaId(e.target.value); setPage(0); }}
            >
              <MenuItem value="all">Todos</MenuItem>
              {tiposPersona.map((tp) => (
                <MenuItem key={tp.id} value={String(tp.id)}>
                  {tp.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="submit" variant="outlined" startIcon={<Search size={16} />}>
            Buscar
          </Button>
        </Stack>

        {canWrite && (
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => {
              setSelectedId(null);
              setDialogOpen(true);
            }}
          >
            Nueva persona
          </Button>
        )}
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Persona</TableCell>
              <TableCell>DNI</TableCell>
              <TableCell>F. Nac.</TableCell>
              <TableCell>Teléfono</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar
                      src={p.tieneFoto ? apiUrl(`personas/${p.id}/foto`) : undefined}
                      sx={{ width: 32, height: 32, fontSize: 12 }}
                    >
                      {p.apellido?.[0]}
                      {p.nombre?.[0]}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {p.completo || `${p.apellido}, ${p.nombre}`}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>{p.documento || "-"}</TableCell>
                <TableCell>
                  {(() => {
                    const s = String(p.fechaNac || "").trim();
                    if (!s || s.startsWith("0000")) return "-";
                    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
                    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
                    const d = new Date(s);
                    if (Number.isNaN(d.getTime())) return "-";
                    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
                  })()}
                </TableCell>
                <TableCell>{p.telefono || p.telefono1 || "-"}</TableCell>
                <TableCell>
                  <Chip
                    label={p.estado === 1 ? "Activo" : "Inactivo"}
                    color={p.estado === 1 ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title={canWrite ? "Editar ficha" : "Ver ficha"}>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedId(p.id);
                        setDialogOpen(true);
                      }}
                    >
                      {canWrite ? <Pencil size={16} /> : <Eye size={16} />}
                    </IconButton>
                  </Tooltip>
                  {isAdmin && (
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => handleDelete(p)}>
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
          count={total}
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

      <PersonaDialog
        open={dialogOpen}
        personaId={selectedId}
        tiposPersona={tiposPersona}
        canWrite={canWrite}
        onClose={() => setDialogOpen(false)}
        onSaved={() => loadPersonas()}
      />
    </Stack>
  );
};
