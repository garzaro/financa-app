import React, { useMemo } from "react";
import Rotas from "../routes/rotas.jsx";
import 'bootstrap/dist/css/bootstrap.min.css';
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import DevErrorBoundary from "@/main/errorBoundary.tsx";
import '../style/App.css'
import '../style/globals.css'
import '../style/custom.css'
import 'toastr/build/toastr.css'
import 'toastr/build/toastr.min.js'
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'primereact/resources/themes/nova/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import { useThemePreference } from '@/theme/useThemePreference.js';

function App() {
  const { resolvedTheme } = useThemePreference();

  const theme = useMemo(() => createTheme({
    palette: {
      mode: resolvedTheme,
      ...(resolvedTheme === 'dark'
        ? {
            background: { default: '#1c2027', paper: '#262c35' },
            text: { primary: '#eceff3', secondary: '#c3cad3' },
            divider: '#3a424d',
          }
        : {
            background: { default: '#f6f7f9', paper: '#ffffff' },
            text: { primary: '#1f252d', secondary: '#5a6470' },
            divider: '#d9dee5',
          }),
    },
  }), [resolvedTheme]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DevErrorBoundary>
        <Rotas />
      </DevErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
