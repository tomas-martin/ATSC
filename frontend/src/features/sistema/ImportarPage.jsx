import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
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
  Typography,
} from "@mui/material";
import { Download, Upload } from "lucide-react";
import apiClient from "../../api/client";

function parseCsvLines(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
}

export const ImportarPage = () => {
  const [tab, setTab] = useState(0);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  // Export & Agenda
  const [categorias, setCategorias] = useState([]);
  const [selCatId, setSelCatId] = useState("");
  const [agenda, setAgenda] = useState({ partidos: [], observaciones: [] });
  const [aPage, setAPage] = useState(0);
  const [aRows, setARows] = useState(10);

  // Import Personas
  const [persPreview, setPersPreview] = useState([]);
  const [pPage, setPPage] = useState(0);
  const [pRows, setPRows] = useState(10);

  // Import Partidos
  const [torneos, setTorneos] = useState([]);
  const [selTorneoId, setSelTorneoId] = useState("");
  const [partPreview, setPartPreview] = useState([]);
  const [mPage, setMPage] = useState(0);
  const [mRows, setMRows] = useState(10);

  useEffect(() => {
    apiClient.get("/categorias").then(({ data }) => setCategorias(data)).catch(() => {});
    apiClient.get("/torneos").then(({ data }) => setTorneos(data)).catch(() => {});
    apiClient.get("/tools/agenda").then(({ data }) => setAgenda(data)).catch(() => {});
  }, []);

  const downloadCsv = async (url, filename) => {
    setError("");
    try {
      const res = await apiClient.get(url, { responseType: "blob" });
      const href = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(href);
    } catch (err) {
      setError(err.response?.data?.error || "Error descargando archivo");
    }
  };

  const handlePersonasCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvLines(text).map((cols) => ({
      apellido: cols[0] || "",
      nombre: cols[1] || "",
      documento: cols[2] || 0,
      fechaNac: cols[3] || "1900-01-01",
      grupo: cols[4] || "",
      obraSocial: cols[5] || "",
      telefono: cols[6] || "",
      telefono1: cols[7] || "",
      telefono2: cols[8] || "",
    }));
    setPersPreview(rows);
    setPPage(0);
  };

  const confirmImportPersonas = async () => {
    setError("");
    setMsg("");
    try {
      const { data } = await apiClient.post("/tools/import/personas", { rows: persPreview });
      setMsg(`Personas importadas: ${data.inserted} insertadas, ${data.skipped} omitidas.`);
      setPersPreview([]);
    } catch (err) {
      setError(err.response?.data?.error || "Error importando personas");
    }
  };

  const handlePartidosCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvLines(text).map((cols) => ({
      fechaNro: Number(cols[0] || 1),
      local: cols[1] || "",
      golesLocal: Number(cols[2] || 0),
      golesVisitante: Number(cols[3] || 0),
      visitante: cols[4] || "",
    }));
    setPartPreview(rows);
    setMPage(0);
  };

  const confirmImportPartidos = async () => {
    if (!selTorneoId) return;
    setError("");
    setMsg("");
    try {
      const { data } = await apiClient.post("/tools/import/partidos", {
        torneoId: selTorneoId,
        rows: partPreview,
      });
      setMsg(`Partidos importados: ${data.inserted} insertados, ${data.skipped} omitidos.`);
      setPartPreview([]);
    } catch (err) {
      setError(err.response?.data?.error || "Error importando partidos");
    }
  };

  const pagAgenda = agenda.partidos.slice(aPage * aRows, aPage * aRows + aRows);
  const pagPers = persPreview.slice(pPage * pRows, pPage * pRows + pRows);
  const pagPart = partPreview.slice(mPage * mRows, mPage * mRows + mRows);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Importación, Exportación y Agenda
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Descarga de planillas CSV/Excel, carga masiva con previsualización y agenda de próximos 30 días.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}
      {msg && <Alert severity="success">{msg}</Alert>}

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          <Tab label="Exportar y Agenda" />
          <Tab label="Importar Personas (CSV)" />
          <Tab label="Importar Partidos (CSV)" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2.5}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
              <Button
                variant="outlined"
                startIcon={<Download size={16} />}
                onClick={() => downloadCsv("/tools/export/personas", "personas_atsc.csv")}
              >
                Exportar Personas (CSV)
              </Button>
              <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 220 } }}>
                <InputLabel>Categoría para planilla</InputLabel>
                <Select
                  label="Categoría para planilla"
                  value={selCatId}
                  onChange={(e) => setSelCatId(e.target.value)}
                >
                  {categorias.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.nombre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                startIcon={<Download size={16} />}
                disabled={!selCatId}
                onClick={() =>
                  downloadCsv(`/tools/export/planilla/${selCatId}`, `planilla_${selCatId}.csv`)
                }
              >
                Exportar Planilla
              </Button>
            </Stack>
          </Paper>

          <Typography variant="subtitle1" fontWeight={700}>
            Agenda Talleres — Próximos 30 días
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha / Hora</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell>Fecha Nro</TableCell>
                  <TableCell align="right">Local</TableCell>
                  <TableCell>Visitante</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pagAgenda.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.fecha}</TableCell>
                    <TableCell>{p.categoria}</TableCell>
                    <TableCell>F{p.fechaNro}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{p.local}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{p.visitante}</TableCell>
                  </TableRow>
                ))}
                {pagAgenda.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      Sin partidos programados en los próximos 30 días
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={agenda.partidos.length}
              page={aPage}
              onPageChange={(_, p) => setAPage(p)}
              rowsPerPage={aRows}
              onRowsPerPageChange={(e) => {
                setARows(parseInt(e.target.value, 10));
                setAPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Filas:"
            />
          </TableContainer>
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button variant="outlined" component="label" startIcon={<Upload size={16} />}>
              Seleccionar CSV Personas
              <input type="file" hidden accept=".csv,.txt" onChange={handlePersonasCsv} />
            </Button>
            <Button
              variant="contained"
              disabled={persPreview.length === 0}
              onClick={confirmImportPersonas}
            >
              Confirmar Importación ({persPreview.length})
            </Button>
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Apellido</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>F. Nac.</TableCell>
                  <TableCell>Teléfono</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pagPers.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.apellido}</TableCell>
                    <TableCell>{r.nombre}</TableCell>
                    <TableCell>{r.documento}</TableCell>
                    <TableCell>{r.fechaNac}</TableCell>
                    <TableCell>{r.telefono}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={persPreview.length}
              page={pPage}
              onPageChange={(_, p) => setPPage(p)}
              rowsPerPage={pRows}
              onRowsPerPageChange={(e) => {
                setPRows(parseInt(e.target.value, 10));
                setPPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="Filas:"
            />
          </TableContainer>
        </Stack>
      )}

      {tab === 2 && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 240 } }}>
              <InputLabel>Torneo destino</InputLabel>
              <Select
                label="Torneo destino"
                value={selTorneoId}
                onChange={(e) => setSelTorneoId(e.target.value)}
              >
                {torneos.map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.nombre} ({t.fecha})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button variant="outlined" component="label" startIcon={<Upload size={16} />}>
              Seleccionar CSV Partidos
              <input type="file" hidden accept=".csv,.txt" onChange={handlePartidosCsv} />
            </Button>
            <Button
              variant="contained"
              disabled={!selTorneoId || partPreview.length === 0}
              onClick={confirmImportPartidos}
            >
              Confirmar Importación ({partPreview.length})
            </Button>
          </Stack>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha Nro</TableCell>
                  <TableCell>Local</TableCell>
                  <TableCell align="center">Resultado</TableCell>
                  <TableCell>Visitante</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pagPart.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>F{r.fechaNro}</TableCell>
                    <TableCell>{r.local}</TableCell>
                    <TableCell align="center">
                      {r.golesLocal} - {r.golesVisitante}
                    </TableCell>
                    <TableCell>{r.visitante}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={partPreview.length}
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
    </Stack>
  );
};
