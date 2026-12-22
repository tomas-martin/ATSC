import { useState } from "react";
import { Box, Paper, Stack, Tab, Tabs, Typography } from "@mui/material";
import { UsersTab } from "./UsersTab";
import { SystemCatalogTab } from "./SystemCatalogTab";
import { LogsTab } from "./LogsTab";

export const SistemaPage = () => {
  const [tab, setTab] = useState(0);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Administración del Sistema
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gestión de usuarios, parámetros de configuración, mensajes, observaciones de agenda y auditoría.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ px: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Usuarios" />
          <Tab label="Parámetros" />
          <Tab label="Mensajes" />
          <Tab label="Observaciones (Agenda)" />
          <Tab label="Auditoría (Logs)" />
        </Tabs>
      </Paper>

      <Box>
        {tab === 0 && <UsersTab />}
        {tab === 1 && (
          <SystemCatalogTab
            endpoint="/system/parametros"
            entityLabel="Parámetro"
            emptyForm={{ nombre: "", valor: "", html: "" }}
            columns={[
              { field: "nombre", label: "Nombre", required: true },
              { field: "valor", label: "Valor" },
              { field: "html", label: "HTML", multiline: true },
            ]}
          />
        )}
        {tab === 2 && (
          <SystemCatalogTab
            endpoint="/system/mensajes"
            entityLabel="Mensaje"
            allowCreateId
            emptyForm={{ id: "", linea1: "", linea2: "", linea3: "" }}
            columns={[
              { field: "linea1", label: "Línea 1", required: true },
              { field: "linea2", label: "Línea 2", required: true },
              { field: "linea3", label: "Línea 3" },
            ]}
          />
        )}
        {tab === 3 && (
          <SystemCatalogTab
            endpoint="/system/observaciones"
            entityLabel="Observación"
            emptyForm={{ fecha: new Date().toISOString().slice(0, 10), texto: "" }}
            columns={[
              {
                field: "fecha",
                label: "Fecha",
                type: "date",
                required: true,
                format: (v) => (v ? String(v).slice(0, 10) : ""),
              },
              { field: "texto", label: "Texto", required: true },
            ]}
          />
        )}
        {tab === 4 && <LogsTab />}
      </Box>
    </Stack>
  );
};
