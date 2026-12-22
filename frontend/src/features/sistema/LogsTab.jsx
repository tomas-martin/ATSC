import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { RefreshCw } from "lucide-react";
import apiClient from "../../api/client";

export const LogsTab = () => {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await apiClient.get("/system/logs", { params: { limit: 100 } });
      setLogs(data);
    } catch (err) {
      setError(err.response?.data?.error || "Error cargando logs");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row" justifyContent="flex-end">
        <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={load}>
          Actualizar
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Fecha y hora</TableCell>
              <TableCell>Usuario</TableCell>
              <TableCell>Evento</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.map((l) => (
              <TableRow key={l.id} hover>
                <TableCell>{l.id}</TableCell>
                <TableCell>{new Date(l.fecha).toLocaleString("es-AR")}</TableCell>
                <TableCell>
                  {l.usuarioNombre ? `${l.usuarioNombre} (${l.usuarioDetalle})` : `#${l.usuarioId}`}
                </TableCell>
                <TableCell>
                  <Chip
                    label={l.evento}
                    color={l.evento === "LOG IN" ? "success" : "default"}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
};
