const LIGHT_LEGACY = new Set([
  'default',
  'bootstrap',
  'materia',
  'android-material',
  'ios-cupertino',
]);
const DARK_LEGACY = new Set(['sketchy', 'purple', 'nurple']);

export function migrateTheme(): 'light' | 'dark' | null {
  const current = localStorage.getItem('dashTheme');
  if (!current) return null;
  if (current === 'light' || current === 'dark') return current;
  const next: 'light' | 'dark' = LIGHT_LEGACY.has(current)
    ? 'light'
    : DARK_LEGACY.has(current)
      ? 'dark'
      : 'light';
  localStorage.setItem('dashTheme', next);
  if (localStorage.getItem('dashThemeMigrationAck') === null) {
    localStorage.setItem('dashThemeMigrationAck', 'false');
  }
  return next;
}
