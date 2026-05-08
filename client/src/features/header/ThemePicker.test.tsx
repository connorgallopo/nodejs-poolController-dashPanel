import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemePicker } from './ThemePicker';
import { setStoredTheme } from '@/lib/localStorage';

describe('ThemePicker', () => {
  it('renders the active theme label on the trigger', () => {
    setStoredTheme('dark');
    render(<ThemePicker />);
    expect(screen.getByRole('button', { name: /theme/i })).toHaveTextContent('Dark');
  });

  it('falls back to Light when no theme has been stored', () => {
    render(<ThemePicker />);
    expect(screen.getByRole('button', { name: /theme/i })).toHaveTextContent('Light');
  });
});
