import { describe, it, expect, beforeEach } from 'vitest';
import { migrateTheme } from './themeMigration';

describe('migrateTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('maps legacy light-leaning themes to "light"', () => {
    for (const name of ['default', 'bootstrap', 'materia', 'android-material', 'ios-cupertino']) {
      localStorage.setItem('dashTheme', name);
      expect(migrateTheme()).toBe('light');
      expect(localStorage.getItem('dashTheme')).toBe('light');
      localStorage.clear();
    }
  });

  it('maps legacy dark-leaning themes to "dark"', () => {
    for (const name of ['sketchy', 'purple', 'nurple']) {
      localStorage.setItem('dashTheme', name);
      expect(migrateTheme()).toBe('dark');
      expect(localStorage.getItem('dashTheme')).toBe('dark');
      localStorage.clear();
    }
  });

  it('passes through "light" and "dark" unchanged', () => {
    localStorage.setItem('dashTheme', 'dark');
    expect(migrateTheme()).toBe('dark');
    expect(localStorage.getItem('dashTheme')).toBe('dark');
  });

  it('returns null when no value is set', () => {
    expect(migrateTheme()).toBeNull();
  });

  it('records that migration ran via dashThemeMigrationAck flag', () => {
    localStorage.setItem('dashTheme', 'sketchy');
    migrateTheme();
    expect(localStorage.getItem('dashThemeMigrationAck')).toBe('false');
  });

  it('does not overwrite an existing dashThemeMigrationAck', () => {
    localStorage.setItem('dashTheme', 'sketchy');
    localStorage.setItem('dashThemeMigrationAck', 'true');
    migrateTheme();
    expect(localStorage.getItem('dashThemeMigrationAck')).toBe('true');
  });
});
