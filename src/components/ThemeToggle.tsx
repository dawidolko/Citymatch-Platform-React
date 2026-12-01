/*
 * Light and dark theme switch.
 *
 * The choice is stored on this device and applied before the first paint by
 * the script in root.tsx. Until the reader chooses, the system preference
 * decides. The button names the theme it switches to.
 */

import { useEffect, useState } from 'react';
import { useLang } from '../lib/use-lang';

type Theme = 'light' | 'dark';

const currentTheme = (): Theme => {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'light' || explicit === 'dark') return explicit;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const rememberTheme = (theme: Theme) => {
  try {
    localStorage.setItem('citymatch-theme', theme);
    return true;
  } catch {
    return false;
  }
};

export function ThemeToggle() {
  const { t } = useLang();
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => setTheme(currentTheme()), []);

  const toggle = () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    rememberTheme(next);
    setTheme(next);
  };

  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark');

  return (
    <button type="button" className="btn px-3" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" focusable="false">
        {theme === 'dark' ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
          </g>
        ) : (
          <path
            d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}
