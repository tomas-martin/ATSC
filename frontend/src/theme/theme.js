import { createTheme } from "@mui/material";

export function createClubTheme(mode = "dark") {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      background: {
        default: isDark ? "#060d17" : "#f3f6fb",
        paper: isDark ? "#0f1e33" : "#ffffff",
      },
      primary: { main: isDark ? "#1e5699" : "#14427a" },
      secondary: { main: "#d92736" },
      info: { main: "#4e5861" },
      success: { main: "#10b981" },
      warning: { main: "#eab308" },
      error: { main: "#d92736" },
      divider: isDark ? "#182d49" : "#d6e0ee",
      text: {
        primary: isDark ? "#ffffff" : "#0c1b33",
        secondary: isDark ? "#8496ad" : "#4f627d",
      },
    },
    typography: {
      fontSize: 13,
      fontFamily: "Inter, Roboto, system-ui, -apple-system, sans-serif",
      button: {
        textTransform: "none",
        fontWeight: 600,
        letterSpacing: 0.2,
      },
    },
    shape: {
      borderRadius: 10,
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            borderColor: isDark ? "#182d49" : "#d6e0ee",
          },
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          "html, body": {
            overflowX: "hidden",
          },
          body: {
            scrollbarColor: isDark ? "#182d49 #0a1524" : "#c2d0e2 #f3f6fb",
            scrollbarWidth: "thin",
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            maxWidth: "100%",
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
          },
        },
      },
      MuiTablePagination: {
        styleOverrides: {
          toolbar: {
            flexWrap: "wrap",
            justifyContent: "flex-end",
            rowGap: 4,
            paddingLeft: 8,
            paddingRight: 8,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            "@media (max-width:600px)": {
              margin: 12,
              width: "calc(100% - 24px)",
              maxWidth: "calc(100% - 24px)",
            },
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            flexWrap: "wrap",
            gap: 8,
          },
        },
      },
    },
  });
}

export const theme = createClubTheme("dark");
