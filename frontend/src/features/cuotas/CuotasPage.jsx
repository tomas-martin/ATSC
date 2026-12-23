import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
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
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { Plus, Trash2 } from "lucide-react";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const CuotasPage = () => {
  const { canWrite } = useAuth();
  const [tab, setTab] = useState(0);
  const [error, setError] = useState("");

  // Tab 0: Resumen
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [tipo, setTipo] = useState(0);
  const [resumen, setResumen] = useState(null);
  const [rPage, setRPage] = useState(0);
  const [rRows, setRRows] = useState(10);

  // Tab 1: Cuotas por persona
  const [personaOpts, setPersonaOpts] = useState([]);
  const [selPersona, setSelPersona] = useState(null);
  const [cuotas, setCuotas] = useState([]);
  const [cPage, setCPage] = useState(0);
  const [cRows, setCRows] = useState(10);
  const [pagoForm, setPagoForm] = useState({
    anio: new Date().getFullYear(),
    mes: new Date().getMonth() + 1,
    fecha: new Date().toISOString().slice(0, 10),
    monto: 0,
  });

  const loadResumen = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/cuotas/resumen", { params: { anio, tipo } });
      setResumen(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando resumen de cuotas");
    }
  }, [anio, tipo]);

  const loadCuotasPersona = useCallback(async (personaId) => {
    if (!personaId) return;
    const { data } = await apiClient.get(`/cuotas/persona/${personaId}`);
    setCuotas(data);
  }, []);

  useEffect(() => {
    loadResumen();
  }, [loadResumen]);

  useEffect(() => {
    if (tab === 1 && personaOpts.length === 0) {
      apiClient.get("/personas", { params: { estado: 1, limit: 50 } }).then(({ data }) => {
        setPersonaOpts(data.items || []);
      });
    }
  }, [tab, personaOpts.length]);

  const searchPersonas = async (q) => {
    if (!q || q.length < 2) return;
    const { data } = await apiClient.get("/personas", { params: { search: q, limit: 30 } });
    setPersonaOpts(data.items || []);
  };

  const handleAddPago = async (e) => {
    e.preventDefault();
    if (!selPersona) return;
    setError("");
    try {
      const { data } = await apiClient.post(`/cuotas/persona/${selPersona.id}`, pagoForm);
      setCuotas(data);
      await loadResumen();
    } catch (err) {
      setError(err.response?.data?.error || "Error registrando cuota");
    }
  };

  const handleDeletePago = async (c) => {
    if (!selPersona) return;
    const { data } = await apiClient.delete(`/cuotas/persona/${selPersona.id}/${c.anio}/${c.mes}`);
    setCuotas(data);
    await loadResumen();
  };

  const mesesList = resumen?.meses || [];
  const paginatedResumen = mesesList.slice(rPage * rRows, rPage * rRows + rRows);
  const paginatedCuotas = cuotas.slice(cPage * cRows, cPage * cRows + cRows);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Cuotas Sociales y Resúmenes
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Resumen financiero anual/mensual y registro de pagos por persona.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label="Resumen Anual / Mensual" />
          <Tab label="Cuotas por Persona" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <TextField
              label="Año"
              type="number"
              size="small"
              sx={{ width: 100 }}
              value={anio}
              onChange={(e) => setAnio(Number(e.target.value))}
            />
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 210 } }}>
              <InputLabel>Criterio</InputLabel>
              <Select label="Criterio" value={tipo} onChange={(e) => setTipo(Number(e.target.value))}>
                <MenuItem value={0}>Por fecha de cobro</MenuItem>
                <MenuItem value={1}>Por mes imputado</MenuItem>
              </Select>
            </FormControl>
            {resumen && (
              <>
                <Chip label={`Cuotas: ${resumen.totalCuotas}`} color="primary" />
                <Chip
                  label={`Total Anual: $${resumen.totalAnual.toLocaleString("es-AR")}`}
                  color="success"
                />
              </>
            )}
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Mes</TableCell>
                  <TableCell align="right">Cant. Cuotas</TableCell>
                  <TableCell align="right">Promedio</TableCell>
                  <TableCell align="right">Monto Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedResumen.map((m) => (
                  <TableRow key={m.mes} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{m.mesNombre}</TableCell>
                    <TableCell align="right">{m.cantCuota}</TableCell>
                    <TableCell align="right">${m.promedio.toLocaleString("es-AR")}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      ${m.monto.toLocaleString("es-AR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={mesesList.length}
              page={rPage}
              onPageChange={(_, p) => setRPage(p)}
              rowsPerPage={rRows}
              onRowsPerPageChange={(e) => {
                setRRows(parseInt(e.target.value, 10));
                setRPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Filas:"
            />
          </TableContainer>
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Autocomplete
            size="small"
            sx={{ maxWidth: 420 }}
            options={personaOpts}
            value={selPersona}
            onChange={(_, v) => {
              setSelPersona(v);
              setCPage(0);
              if (v) loadCuotasPersona(v.id);
              else setCuotas([]);
            }}
            onInputChange={(_, v) => searchPersonas(v)}
            getOptionLabel={(o) => `${o.apellido}, ${o.nombre} (${o.documento || "s/DNI"})`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            renderInput={(params) => <TextField {...params} label="Seleccionar persona" />}
          />

          {selPersona && canWrite && (
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                component="form"
                onSubmit={handleAddPago}
                alignItems={{ xs: "stretch", sm: "center" }}
              >
                <TextField
                  label="Año"
                  type="number"
                  size="small"
                  sx={{ width: { xs: "100%", sm: 95 } }}
                  value={pagoForm.anio}
                  onChange={(e) => setPagoForm({ ...pagoForm, anio: Number(e.target.value) })}
                />
                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 130 } }}>
                  <InputLabel>Mes</InputLabel>
                  <Select
                    label="Mes"
                    value={pagoForm.mes}
                    onChange={(e) => setPagoForm({ ...pagoForm, mes: Number(e.target.value) })}
                  >
                    {MESES.map((m, idx) => (
                      <MenuItem key={m} value={idx + 1}>
                        {m}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Fecha pago"
                  type="date"
                  size="small"
                  value={pagoForm.fecha}
                  onChange={(e) => setPagoForm({ ...pagoForm, fecha: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="Monto"
                  type="number"
                  size="small"
                  sx={{ width: { xs: "100%", sm: 120 } }}
                  value={pagoForm.monto}
                  onChange={(e) => setPagoForm({ ...pagoForm, monto: Number(e.target.value) })}
                />
                <Button type="submit" variant="contained" startIcon={<Plus size={16} />}>
                  Registrar
                </Button>
              </Stack>
            </Paper>
          )}

          {selPersona && (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Año</TableCell>
                    <TableCell>Mes</TableCell>
                    <TableCell>Fecha Cobro</TableCell>
                    <TableCell align="right">Monto</TableCell>
                    {canWrite && <TableCell align="right">Quitar</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedCuotas.map((c) => (
                    <TableRow key={`${c.anio}-${c.mes}`}>
                      <TableCell>{c.anio}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{c.mesNombre}</TableCell>
                      <TableCell>{c.fecha}</TableCell>
                      <TableCell align="right">${Number(c.monto).toLocaleString("es-AR")}</TableCell>
                      {canWrite && (
                        <TableCell align="right">
                          <IconButton size="small" color="error" onClick={() => handleDeletePago(c)}>
                            <Trash2 size={15} />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {paginatedCuotas.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={canWrite ? 5 : 4} align="center">
                        Sin cuotas registradas
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={cuotas.length}
                page={cPage}
                onPageChange={(_, p) => setCPage(p)}
                rowsPerPage={cRows}
                onRowsPerPageChange={(e) => {
                  setCRows(parseInt(e.target.value, 10));
                  setCPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage="Filas:"
              />
            </TableContainer>
          )}
        </Stack>
      )}
    </Stack>
  );
};
