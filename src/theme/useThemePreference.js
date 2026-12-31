import { useContext } from 'react';
import { ThemePreferenceContext } from './themeContext.js';

export function useThemePreference() {
  const context = useContext(ThemePreferenceContext);
  if (!context) {
    throw new Error('useThemePreference deve ser usado dentro de ThemePreferenceProvider');
  }
  return context;
}
