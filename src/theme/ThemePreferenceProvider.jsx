import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemePreferenceContext } from './themeContext.js';
import { applyThemeToDocument } from './themeApply.js';
import {
  getSystemTheme,
  isThemeMode,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
} from './themeStorage.js';

export function ThemePreferenceProvider({ children }) {
  const [mode, setModeState] = useState(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());

  const resolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    setSystemTheme(media.matches ? 'dark' : 'light');
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleChange);
      return () => media.removeEventListener('change', handleChange);
    }
    media.addListener(handleChange);
    return () => media.removeListener(handleChange);
  }, []);

  useEffect(() => {
    applyThemeToDocument(mode);
  }, [mode, systemTheme]);

  const setMode = useCallback((nextMode) => {
    if (!isThemeMode(nextMode)) return;
    setModeState(nextMode);
    writeStoredTheme(nextMode);
    applyThemeToDocument(nextMode);
  }, []);

  const value = useMemo(
    () => ({ mode, resolvedTheme, setMode }),
    [mode, resolvedTheme, setMode],
  );

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}
