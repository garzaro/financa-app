import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useThemePreference } from '@/theme/useThemePreference.js';

const OPTIONS = [
  { value: 'system', label: 'Sistema', Icon: Monitor },
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Escuro', Icon: Moon },
];

export function ThemeToggle({ className = '' }) {
  const { mode, resolvedTheme, setMode } = useThemePreference();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const TriggerIcon = resolvedTheme === 'dark' ? Moon : Sun;
  const triggerLabel = mode === 'system' ?
    'Tema: sistema' : mode === 'dark' ?
    'Tema: escuro' : 'Tema: claro';

  return (
    <div ref={rootRef} className={`relative ${className}`.trim()}>
      <button
        type="button"
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Tema"
        onClick={() => setOpen((value) => !value)}
        className="theme-toggle-trigger inline-flex h-9 w-9  items-center justify-center rounded
        transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-pink-500/70"
      >
        <TriggerIcon className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Tema da interface"
          className="theme-toggle-menu absolute right-0 z-50 mt-2 min-w-[7.5rem] rounded-lg border p-1 shadow-lg"
        >
          {OPTIONS.map(({ value, label, Icon }) => {
            const active = mode === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setMode(value);
                  setOpen(false);
                }}
                className={`theme-toggle__btn flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 
                text-[11px] transition-colors duration-200 ${
                  active ? 'theme-toggle__btn--active' : ''
                }`.trim()}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ThemeToggle;
