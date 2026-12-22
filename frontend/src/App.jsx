import { CssBaseline } from "@mui/material";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeModeProvider } from "./context/ThemeModeContext";
import { AppRouter } from "./routes/AppRouter";

function App() {
  return (
    <ThemeModeProvider>
      <CssBaseline />
      <BrowserRouter basename="/">
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </BrowserRouter>
    </ThemeModeProvider>
  );
}

export default App;
