import { useCallback, useEffect, useState } from "react";
import {
  Alert,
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
} from "@mui/material";
import { Pencil, Plus, Trash2 } from "lucide-react";
import apiClient from "../../api/client";

export const SystemCatalogTab = ({
  endpoint,
  entityLabel,
  columns,
  emptyForm,
  allowCreateId = false,
}) => {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get(endpoint);
      setRows(data);
    } catch (err) {
      setError(err.response?.data?.error || `Error cargando ${entityLabel}`);
    }
  }, [endpoint, entityLabel]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    const next = { ...emptyForm };
    for (const key of Object.keys(emptyForm)) {
      const val = row[key];
      if (key === "fecha" && val) {
        next[key] = String(val).slice(0, 10);
      } else {
        next[key] = val ?? "";
      }
    }
    setForm(next);
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId !== null) {
        await apiClient.put(`${endpoint}/${editingId}`, form);
      } else {
        await apiClient.post(endpoint, form);
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando registro");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`¿Eliminar ${entityLabel} #${row.id}?`)) return;
    setError("");
    try {
      await apiClient.delete(`${endpoint}/${row.id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando registro");
    }
  };

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row" justifyContent="flex-end">
        <Button variant="contained" startIcon={<Plus size={16} />} onClick={openNew}>
          Agregar {entityLabel}
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              {columns.map((c) => (
                <TableCell key={c.field}>{c.label}</TableCell>
              ))}
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.id}</TableCell>
                {columns.map((c) => (
                  <TableCell key={c.field}>
                    {c.format ? c.format(r[c.field]) : r[c.field]}
                  </TableCell>
                ))}
                <TableCell align="right">
                  <IconButton size="small" onClick={() => openEdit(r)}>
                    <Pencil size={16} />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(r)}>
                    <Trash2 size={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 2} align="center">
                  Sin registros
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>
            {editingId !== null ? `Editar ${entityLabel} #${editingId}` : `Nuevo ${entityLabel}`}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {allowCreateId && editingId === null && (
                <TextField
                  label="ID"
                  type="number"
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  required
                  fullWidth
                />
              )}
              {columns.map((c) => (
                <TextField
                  key={c.field}
                  label={c.label}
                  type={c.type || "text"}
                  value={form[c.field] ?? ""}
                  onChange={(e) => setForm({ ...form, [c.field]: e.target.value })}
                  required={c.required}
                  multiline={c.multiline}
                  rows={c.multiline ? 3 : undefined}
                  slotProps={c.type === "date" ? { inputLabel: { shrink: true } } : undefined}
                  fullWidth
                />
              ))}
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
