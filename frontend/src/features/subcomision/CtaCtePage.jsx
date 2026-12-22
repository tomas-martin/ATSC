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

export const CtaCtePage = () => {
  const { canWrite } = useAuth();
  const [tab, setTab] = useState(0);
  const [desde, setDesde] = useState("2020-01-01");
  const [cta, setCta] = useState(null);
  const [comprobantes, setComprobantes] = useState([]);
  const [error, setError] = useState("");

  const [mPage, setMPage] = useState(0);
  const [mRows, setMRows] = useState(10);
  const [cPage, setCPage] = useState(0);
  const [cRows, setCRows] = useState(10);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    monto: 0,
    tipo: "",
    detalle: "",
    suma: 1,
  });

  const loadAll = useCallback(async () => {
    setError("");
    try {
      const [{ data: ctaData }, { data: compData }] = await Promise.all([
        apiClient.get("/subcomision/ctacte", { params: { desde } }),
        apiClient.get("/subcomision/comprobantes"),
      ]);
      setCta(ctaData);
      setComprobantes(compData);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando cuenta corriente");
    }
  }, [desde]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSave = async (e) => {
    e.preventDefault();
    await apiClient.post("/subcomision/comprobantes", form);
    setOpen(false);
    await loadAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este comprobante?")) return;
    await apiClient.delete(`/subcomision/comprobantes/${id}`);
    await loadAll();
  };

  const movs = cta?.movimientos || [];
  const paginatedMovs = movs.slice(mPage * mRows, mPage * mRows + mRows);
  const paginatedComp = comprobantes.slice(cPage * cRows, cPage * cRows + cRows);

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Cuenta Corriente
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Movimientos consolidados de comprobantes y pases imputados.
          </Typography>
        </Box>
        {canWrite && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Nuevo comprobante
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label="Estado de Cuenta" />
          <Tab label="Comprobantes" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <TextField
              label="Desde"
              type="date"
              size="small"
              value={desde}
              onChange={(e) => {
                setDesde(e.target.value);
                setMPage(0);
              }}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            {cta && (
              <>
                <Chip label={`Saldo Inicial: $${cta.saldoInicial.toLocaleString("es-AR")}`} variant="outlined" />
                <Chip
                  label={`Saldo Actual: $${cta.saldoActual.toLocaleString("es-AR")}`}
                  color={cta.saldoActual >= 0 ? "success" : "error"}
                />
              </>
            )}
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Detalle</TableCell>
                  <TableCell align="right">Debe / Haber</TableCell>
                  <TableCell align="right">Saldo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedMovs.map((m) => (
                  <TableRow key={m.idx} hover>
                    <TableCell>{m.fecha}</TableCell>
                    <TableCell>{m.tipo}</TableCell>
                    <TableCell>{m.detalle}</TableCell>
                    <TableCell
                      align="right"
                      sx={{ color: m.debeHaber === 1 ? "success.main" : "error.main", fontWeight: 600 }}
                    >
                      {m.debeHaber === 1 ? "+" : "-"}${m.monto.toLocaleString("es-AR")}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      ${m.saldo.toLocaleString("es-AR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={movs.length}
              page={mPage}
              onPageChange={(_, p) => setMPage(p)}
              rowsPerPage={mRows}
              onRowsPerPageChange={(e) => {
                setMRows(parseInt(e.target.value, 10));
                setMPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Filas:"
            />
          </TableContainer>
        </Stack>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Detalle</TableCell>
                <TableCell align="right">Monto</TableCell>
                {canWrite && <TableCell align="right">Quitar</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedComp.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.fecha}</TableCell>
                  <TableCell>{c.tipo}</TableCell>
                  <TableCell>{c.detalle}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ color: c.suma === 1 ? "success.main" : "error.main", fontWeight: 600 }}
                  >
                    {c.suma === 1 ? "+" : "-"}${c.monto.toLocaleString("es-AR")}
                  </TableCell>
                  {canWrite && (
                    <TableCell align="right">
                      <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}>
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
            count={comprobantes.length}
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

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>Nuevo comprobante</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={0.5}>
              <Grid size={{ xs: 6 }}>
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
              <Grid size={{ xs: 6 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Movimiento</InputLabel>
                  <Select
                    label="Movimiento"
                    value={form.suma}
                    onChange={(e) => setForm({ ...form, suma: Number(e.target.value) })}
                  >
                    <MenuItem value={1}>Suma (+)</MenuItem>
                    <MenuItem value={0}>Resta (-)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Tipo"
                  size="small"
                  fullWidth
                  required
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Detalle"
                  size="small"
                  fullWidth
                  value={form.detalle}
                  onChange={(e) => setForm({ ...form, detalle: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Monto"
                  type="number"
                  size="small"
                  fullWidth
                  required
                  value={form.monto}
                  onChange={(e) => setForm({ ...form, monto: Number(e.target.value) })}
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
