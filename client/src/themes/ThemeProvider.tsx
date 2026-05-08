import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { migrateTheme } from './themeMigration';
import { getStoredTheme, useStoredTheme } from '@/lib/localStorage';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const stored = useStoredTheme();

  useEffect(() => {
    migrateTheme();
  }, []);

  useEffect(() => {
    const resolved =
      stored ??
      getStoredTheme() ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', resolved);
  }, [stored]);

  return <>{children}</>;
}
