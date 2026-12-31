import { resolveTheme } from './themeStorage.js';

export function applyThemeToDocument(mode) {
  if (typeof document === 'undefined') return resolveTheme(mode);
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
  root.dataset.bsTheme = resolved;
  root.style.colorScheme = resolved;
  return resolved;
}
