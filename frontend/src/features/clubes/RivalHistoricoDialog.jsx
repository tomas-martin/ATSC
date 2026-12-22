import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import apiClient, { apiUrl } from "../../api/client";

export const RivalHistoricoDialog = ({ open, equipo, onClose }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    if (!open || !equipo?.id) return;
    setPage(0);
    setError("");
    apiClient
      .get(`/planilla/rival/${equipo.id}/historico`)
      .then(({ data: res }) => setData(res))
      .catch((err) => setError(err.response?.data?.error || "Error cargando historial"));
  }, [open, equipo]);

  const list = data?.partidos || [];
  const paginated = list.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {equipo?.escudo && (
            <Avatar src={apiUrl(`escudos/${equipo.escudo}`)} sx={{ width: 34, height: 34 }} />
          )}
          <span>Historial Talleres vs. {equipo?.nombre}</span>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {data && (
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`PJ: ${data.resumen.pj}`} color="primary" />
              <Chip label={`Ganados Talleres: ${data.resumen.ganados}`} color="success" />
              <Chip label={`Empates: ${data.resumen.empatados}`} variant="outlined" />
              <Chip label={`Ganados Rival: ${data.resumen.perdidos}`} color="error" variant="outlined" />
              <Chip label={`Goles: ${data.resumen.gf} - ${data.resumen.gc}`} variant="outlined" />
            </Stack>

            <Typography variant="subtitle2">Partidos Oficiales Cerrados</Typography>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Torneo</TableCell>
                    <TableCell>Categoría</TableCell>
                    <TableCell align="right">Local</TableCell>
                    <TableCell align="center">Resultado</TableCell>
                    <TableCell>Visitante</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginated.map((m) => (
                    <TableRow key={m.id} hover>
                      <TableCell>{m.fecha}</TableCell>
                      <TableCell>{m.torneoNombre}</TableCell>
                      <TableCell>{m.categoria}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{m.equipoLocalNombre}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 800 }}>
                        {m.golesLocal} - {m.golesVisitante}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{m.equipoVisitanteNombre}</TableCell>
                    </TableRow>
                  ))}
                  {paginated.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        Sin enfrentamientos cerrados registrados
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={list.length}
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
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};
