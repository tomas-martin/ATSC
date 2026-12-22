import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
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
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = {
  nombre: "",
  detalle: "",
  password: "",
  tipo: 0,
  subComision: false,
  activo: true,
};

const TIPO_LABEL = {
  0: "Operador (0)",
  1: "Administrador (1)",
  2: "Solo lectura (2)",
};

export const UsersTab = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async (q = "") => {
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.get("/users", { params: q ? { search: q } : {} });
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando usuarios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (u) => {
    setEditingId(u.id);
    setForm({
      nombre: u.nombre,
      detalle: u.detalle,
      password: "",
      tipo: u.tipo,
      subComision: u.subComision,
      activo: u.activo,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await apiClient.put(`/users/${editingId}`, payload);
      } else {
        await apiClient.post("/users", form);
      }
      setDialogOpen(false);
      await fetchUsers(search);
    } catch (err) {
      setError(err.response?.data?.error || "No se pudo guardar el usuario");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario "${u.nombre}"?`)) return;
    setError("");
    try {
      await apiClient.delete(`/users/${u.id}`);
      await fetchUsers(search);
    } catch (err) {
      setError(err.response?.data?.error || "No se pudo eliminar el usuario");
    }
  };

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="space-between">
        <Stack
          direction="row"
          spacing={1}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            fetchUsers(search);
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar usuario o detalle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
          />
          <Button type="submit" variant="outlined" startIcon={<Search size={16} />}>
            Buscar
          </Button>
        </Stack>

        <Button variant="contained" startIcon={<Plus size={16} />} onClick={openCreate}>
          Nuevo usuario
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Detalle</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Subcomisión</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell>{u.id}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{u.nombre}</TableCell>
                <TableCell>{u.detalle}</TableCell>
                <TableCell>{TIPO_LABEL[u.tipo] ?? u.tipo}</TableCell>
                <TableCell>
                  <Chip
                    label={u.subComision ? "Sí" : "No"}
                    color={u.subComision ? "warning" : "default"}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={u.activo ? "Activo" : "Inactivo"}
                    color={u.activo ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => openEdit(u)}>
                      <Pencil size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar">
                    <span>
                      <IconButton
                        size="small"
                        color="error"
                        disabled={u.id === currentUser?.id}
                        onClick={() => handleDelete(u)}
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {!loading && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Sin usuarios para mostrar
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editingId ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Nombre de usuario"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                inputProps={{ maxLength: 20 }}
                required
                fullWidth
              />
              <TextField
                label="Nombre completo / Detalle"
                value={form.detalle}
                onChange={(e) => setForm({ ...form, detalle: e.target.value })}
                inputProps={{ maxLength: 50 }}
                required
                fullWidth
              />
              <TextField
                label={editingId ? "Nueva contraseña (dejar vacío para mantener)" : "Contraseña"}
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editingId}
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Tipo de usuario</InputLabel>
                <Select
                  label="Tipo de usuario"
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: Number(e.target.value) })}
                >
                  <MenuItem value={0}>Operador (Ver / Crear / Editar)</MenuItem>
                  <MenuItem value={1}>Administrador (Control total)</MenuItem>
                  <MenuItem value={2}>Solo lectura</MenuItem>
                </Select>
              </FormControl>
              <Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.subComision}
                      onChange={(e) => setForm({ ...form, subComision: e.target.checked })}
                    />
                  }
                  label="Miembro de Subcomisión (Pases, Cta Cte, Camisetas, Notas)"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.activo}
                      onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                    />
                  }
                  label="Usuario activo"
                />
              </Box>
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
