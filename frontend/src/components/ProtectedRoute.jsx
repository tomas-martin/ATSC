import { Box, CircularProgress } from "@mui/material";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({
  children,
  requireAdmin = false,
  requireSubComision = false,
  requireCuotasAccess = false,
}) => {
  const { loading, isAuthenticated, isAdmin, isSubComision, canViewCuotas } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (requireSubComision && !isSubComision) {
    return <Navigate to="/" replace />;
  }

  if (requireCuotasAccess && !canViewCuotas) {
    return <Navigate to="/" replace />;
  }

  return children;
};
