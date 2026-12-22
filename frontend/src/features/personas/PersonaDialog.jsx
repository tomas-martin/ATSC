import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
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
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { Check, Plus, Trash2, Upload, X } from "lucide-react";
import apiClient, { apiUrl } from "../../api/client";
import { DateTimePickerField } from "../../components/DateTimePickerField";

const EMPTY_PERSONA = {
  apellido: "",
  nombre: "",
  fechaNac: "",
  domicilio: "",
  localidad: "",
  grupo: "",
  obraSocial: "",
  telefono: "",
  telefono1: "",
  telefono2: "",
  documento: "",
  estado: 1,
  nroCarnet: 0,
  carnet: 0,
  asistencia: 1,
  mail: "",
  mail2: "",
  nSocio: "",
  rolesIds: [],
};

const EMPTY_HAB = {
  anio: new Date().getFullYear(),
  fotoPerfil: false,
  fotoDniFrente: false,
  fotoDniDorso: false,
  pagoDerecho: false,
  pagoCarnet: false,
  fichaMedica: false,
};

export const PersonaDialog = ({ open, personaId, tiposPersona, canWrite, onClose, onSaved }) => {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState(EMPTY_PERSONA);
  const [habilitaciones, setHabilitaciones] = useState([]);
  const [habForm, setHabForm] = useState(EMPTY_HAB);
  const [tieneFoto, setTieneFoto] = useState(false);
  const [fotoVersion, setFotoVersion] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(0);
    setError("");
    if (!personaId) {
      setForm(EMPTY_PERSONA);
      setHabilitaciones([]);
      setTieneFoto(false);
      return;
    }

    apiClient
      .get(`/personas/${personaId}`)
      .then(({ data }) => {
        setForm({
          apellido: data.apellido || "",
          nombre: data.nombre || "",
          fechaNac: (() => {
            const s = String(data.fechaNac || "").trim();
            if (!s || s.startsWith("0000")) return "";
            const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
            if (m) return `${m[1]}-${m[2]}-${m[3]}`;
            const d = new Date(s);
            if (Number.isNaN(d.getTime())) return "";
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          })(),
          domicilio: data.domicilio || "",
          localidad: data.localidad || "",
          grupo: data.grupo || "",
          obraSocial: data.obraSocial || "",
          telefono: data.telefono || "",
          telefono1: data.telefono1 || "",
          telefono2: data.telefono2 || "",
          documento: data.documento || "",
          estado: data.estado ?? 1,
          nroCarnet: data.nroCarnet ?? 0,
          carnet: data.carnet ?? 0,
          asistencia: data.asistencia ?? 1,
          mail: data.mail || "",
          mail2: data.mail2 || "",
          nSocio: data.nSocio ?? "",
          rolesIds: (data.roles || []).map((r) => r.id),
        });
        setHabilitaciones(data.habilitaciones || []);
        setTieneFoto(Boolean(data.tieneFoto));
        setFotoVersion((v) => v + 1);
      })
      .catch((err) => setError(err.response?.data?.error || "Error cargando ficha"));
  }, [open, personaId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        documento: Number(form.documento || 0),
        nroCarnet: Number(form.nroCarnet || 0),
        carnet: Number(form.carnet || 0),
        nSocio: form.nSocio === "" ? null : Number(form.nSocio),
      };
      if (personaId) {
        await apiClient.put(`/personas/${personaId}`, payload);
      } else {
        await apiClient.post("/personas", payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "No se pudo guardar la persona");
    } finally {
      setSaving(false);
    }
  };

  const toggleRole = (id) => {
    setForm((prev) => ({
      ...prev,
      rolesIds: prev.rolesIds.includes(id)
        ? prev.rolesIds.filter((r) => r !== id)
        : [...prev.rolesIds, id],
    }));
  };

  const handleSaveHab = async () => {
    if (!personaId) return;
    setError("");
    try {
      const { data } = await apiClient.put(`/personas/${personaId}/habilitacion`, habForm);
      setHabilitaciones(data.habilitaciones || []);
    } catch (err) {
      setError(err.response?.data?.error || "Error guardando habilitación");
    }
  };

  const handleDeleteHab = async (anio) => {
    if (!personaId) return;
    setError("");
    try {
      const { data } = await apiClient.delete(`/personas/${personaId}/habilitacion/${anio}`);
      setHabilitaciones(data.habilitaciones || []);
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando habilitación");
    }
  };

  const handleUploadFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !personaId) return;
    const fd = new FormData();
    fd.append("foto", file);
    setError("");
    try {
      await apiClient.post(`/personas/${personaId}/foto`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setTieneFoto(true);
      setFotoVersion((v) => v + 1);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || "Error subiendo foto");
    }
  };

  const handleDeleteFoto = async () => {
    if (!personaId) return;
    setError("");
    try {
      await apiClient.delete(`/personas/${personaId}/foto`);
      setTieneFoto(false);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || "Error eliminando foto");
    }
  };

  const BoolIcon = ({ val }) => (val ? <Check size={16} color="#10b981" /> : <X size={16} color="#8496ad" />);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSave}>
        <DialogTitle>{personaId ? `Ficha de Persona #${personaId}` : "Nueva Persona"}</DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{ mb: 2 }}
          >
            <Tab label="Datos Personales" />
            <Tab label="Roles" />
            <Tab label="Habilitación Anual" disabled={!personaId} />
            <Tab label="Foto" disabled={!personaId} />
          </Tabs>

          {tab === 0 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Apellido"
                  value={form.apellido}
                  onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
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
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="DNI"
                  type="number"
                  value={form.documento}
                  onChange={(e) => setForm({ ...form, documento: e.target.value })}
                  required
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DateTimePickerField
                  dateOnly
                  fullWidth
                  value={form.fechaNac}
                  onChange={(val) => setForm({ ...form, fechaNac: val })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    label="Estado"
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: Number(e.target.value) })}
                  >
                    <MenuItem value={1}>Activo</MenuItem>
                    <MenuItem value={0}>Inactivo</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Teléfono"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Teléfono Alt. 1"
                  value={form.telefono1}
                  onChange={(e) => setForm({ ...form, telefono1: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Teléfono Alt. 2"
                  value={form.telefono2}
                  onChange={(e) => setForm({ ...form, telefono2: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Domicilio"
                  value={form.domicilio}
                  onChange={(e) => setForm({ ...form, domicilio: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Localidad"
                  value={form.localidad}
                  onChange={(e) => setForm({ ...form, localidad: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Grupo Sanguíneo"
                  value={form.grupo}
                  onChange={(e) => setForm({ ...form, grupo: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  label="Obra Social"
                  value={form.obraSocial}
                  onChange={(e) => setForm({ ...form, obraSocial: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Email"
                  value={form.mail}
                  onChange={(e) => setForm({ ...form, mail: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Nº Carnet"
                  type="number"
                  value={form.nroCarnet}
                  onChange={(e) => setForm({ ...form, nroCarnet: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Nº Socio"
                  type="number"
                  value={form.nSocio}
                  onChange={(e) => setForm({ ...form, nSocio: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
            </Grid>
          )}

          {tab === 1 && (
            <FormGroup>
              {tiposPersona.map((tp) => (
                <FormControlLabel
                  key={tp.id}
                  control={
                    <Checkbox
                      checked={form.rolesIds.includes(tp.id)}
                      onChange={() => toggleRole(tp.id)}
                      disabled={!canWrite}
                    />
                  }
                  label={tp.nombre}
                />
              ))}
            </FormGroup>
          )}

          {tab === 2 && personaId && (
            <Stack spacing={2}>
              {canWrite && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" mb={1}>
                    Registrar / Actualizar Año de Habilitación
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                    <TextField
                      label="Año"
                      type="number"
                      size="small"
                      sx={{ width: 100 }}
                      value={habForm.anio}
                      onChange={(e) => setHabForm({ ...habForm, anio: Number(e.target.value) })}
                    />
                    {[
                      ["fotoPerfil", "Foto Perfil"],
                      ["fotoDniFrente", "DNI Frente"],
                      ["fotoDniDorso", "DNI Dorso"],
                      ["pagoDerecho", "Pago Derecho"],
                      ["pagoCarnet", "Pago Carnet"],
                      ["fichaMedica", "Ficha Médica"],
                    ].map(([key, label]) => (
                      <FormControlLabel
                        key={key}
                        control={
                          <Checkbox
                            size="small"
                            checked={habForm[key]}
                            onChange={(e) => setHabForm({ ...habForm, [key]: e.target.checked })}
                          />
                        }
                        label={label}
                      />
                    ))}
                    <Button variant="contained" size="small" startIcon={<Plus size={15} />} onClick={handleSaveHab}>
                      Guardar Año
                    </Button>
                  </Stack>
                </Paper>
              )}

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Año</TableCell>
                      <TableCell align="center">Foto</TableCell>
                      <TableCell align="center">DNI Frente</TableCell>
                      <TableCell align="center">DNI Dorso</TableCell>
                      <TableCell align="center">Derecho</TableCell>
                      <TableCell align="center">Carnet</TableCell>
                      <TableCell align="center">F. Médica</TableCell>
                      {canWrite && <TableCell align="right">Quitar</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {habilitaciones.map((h) => (
                      <TableRow key={h.anio}>
                        <TableCell sx={{ fontWeight: 700 }}>{h.anio}</TableCell>
                        <TableCell align="center"><BoolIcon val={h.fotoPerfil} /></TableCell>
                        <TableCell align="center"><BoolIcon val={h.fotoDniFrente} /></TableCell>
                        <TableCell align="center"><BoolIcon val={h.fotoDniDorso} /></TableCell>
                        <TableCell align="center"><BoolIcon val={h.pagoDerecho} /></TableCell>
                        <TableCell align="center"><BoolIcon val={h.pagoCarnet} /></TableCell>
                        <TableCell align="center"><BoolIcon val={h.fichaMedica} /></TableCell>
                        {canWrite && (
                          <TableCell align="right">
                            <IconButton size="small" color="error" onClick={() => handleDeleteHab(h.anio)}>
                              <Trash2 size={15} />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {habilitaciones.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={canWrite ? 8 : 7} align="center">
                          Sin habilitaciones registradas
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}

          {tab === 3 && personaId && (
            <Stack spacing={2} alignItems="center" py={2}>
              <Avatar
                src={tieneFoto ? apiUrl(`personas/${personaId}/foto?v=${fotoVersion}`) : undefined}
                sx={{ width: 120, height: 120, fontSize: 36 }}
              >
                {form.nombre?.[0]}
                {form.apellido?.[0]}
              </Avatar>
              {canWrite && (
                <Stack direction="row" spacing={1.5}>
                  <Button variant="contained" component="label" startIcon={<Upload size={16} />}>
                    Subir foto
                    <input type="file" hidden accept="image/*" onChange={handleUploadFoto} />
                  </Button>
                  {tieneFoto && (
                    <Button variant="outlined" color="error" startIcon={<Trash2 size={16} />} onClick={handleDeleteFoto}>
                      Quitar foto
                    </Button>
                  )}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">
            Cerrar
          </Button>
          {canWrite && (tab === 0 || tab === 1) && (
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
};
