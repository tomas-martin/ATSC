import { Route, Routes } from "react-router-dom";
import { ModulePlaceholderPage } from "../common/components/ModulePlaceholderPage";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AsistenciaPage } from "../features/asistencia/AsistenciaPage";
import { LoginPage } from "../features/auth/LoginPage";
import { CategoriasPage } from "../features/categorias/CategoriasPage";
import { ClubesPage } from "../features/clubes/ClubesPage";
import { EquiposPage } from "../features/clubes/EquiposPage";
import { CuotasPage } from "../features/cuotas/CuotasPage";
import { HomePage } from "../features/home/HomePage";
import { PersonasPage } from "../features/personas/PersonasPage";
import { ImportarPage } from "../features/sistema/ImportarPage";
import { SistemaPage } from "../features/sistema/SistemaPage";
import { CamisetasPage } from "../features/subcomision/CamisetasPage";
import { CtaCtePage } from "../features/subcomision/CtaCtePage";
import { NotasPage } from "../features/subcomision/NotasPage";
import { PasesPage } from "../features/subcomision/PasesPage";
import { TorneoDetallePage } from "../features/torneos/TorneoDetallePage";
import { TorneosPage } from "../features/torneos/TorneosPage";
import { FichaPartidoPage } from "../features/torneos/FichaPartidoPage";
import { AppLayout } from "../layout/AppLayout";

export const AppRouter = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Módulos públicos (Fases 2 y 3) */}
        <Route path="/clubes" element={<ClubesPage />} />
        <Route path="/torneos" element={<TorneosPage />} />
        <Route path="/torneos/:id" element={<TorneoDetallePage />} />

        {/* Módulos autenticados */}
        <Route
          path="/partidos/:partidoId"
          element={
            <ProtectedRoute requireAdmin>
              <FichaPartidoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/personas"
          element={
            <ProtectedRoute>
              <PersonasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categorias"
          element={
            <ProtectedRoute>
              <CategoriasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/asistencia"
          element={
            <ProtectedRoute>
              <AsistenciaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cuotas"
          element={
            <ProtectedRoute requireCuotasAccess>
              <CuotasPage />
            </ProtectedRoute>
          }
        />

        {/* Módulos Subcomisión */}
        <Route
          path="/notas"
          element={
            <ProtectedRoute requireSubComision>
              <NotasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/camisetas"
          element={
            <ProtectedRoute requireSubComision>
              <CamisetasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ctacte"
          element={
            <ProtectedRoute requireSubComision>
              <CtaCtePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pases"
          element={
            <ProtectedRoute requireSubComision>
              <PasesPage />
            </ProtectedRoute>
          }
        />

        {/* Módulos Admin */}
        <Route
          path="/sistema"
          element={
            <ProtectedRoute requireAdmin>
              <SistemaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/equipos"
          element={
            <ProtectedRoute requireAdmin>
              <EquiposPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/importar"
          element={
            <ProtectedRoute requireAdmin>
              <ImportarPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
};
