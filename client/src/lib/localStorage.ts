import { useSyncExternalStore } from 'react';

export function getStoredTheme(): 'light' | 'dark' | null {
  const v = localStorage.getItem('dashTheme');
  return v === 'light' || v === 'dark' ? v : null;
}

export function setStoredTheme(theme: 'light' | 'dark') {
  localStorage.setItem('dashTheme', theme);
  window.dispatchEvent(new StorageEvent('storage', { key: 'dashTheme' }));
}

export function useStoredTheme(): 'light' | 'dark' | null {
  return useSyncExternalStore(
    (cb) => {
      const handler = (e: StorageEvent) => {
        if (e.key === 'dashTheme') cb();
      };
      window.addEventListener('storage', handler);
      return () => {
        window.removeEventListener('storage', handler);
      };
    },
    getStoredTheme,
    () => null,
  );
}
