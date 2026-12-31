export const THEME_STORAGE_KEY = 'financa-theme';
export const THEME_MODES = ['system', 'light', 'dark'];

export function isThemeMode(value) {
  return THEME_MODES.includes(value);
}

export function readStoredTheme() {
  if (typeof window === 'undefined') return 'system';
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

export function writeStoredTheme(mode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // armazenamento indisponivel (modo privado/restrito): segue sem persistir
  }
}

export function getSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(mode) {
  return mode === 'system' ? getSystemTheme() : mode;
}
