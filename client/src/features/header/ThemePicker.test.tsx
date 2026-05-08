import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemePicker } from './ThemePicker';

describe('ThemePicker', () => {
  it('renders the active theme label on the trigger', () => {
    render(
      <ThemePicker
        themes={[
          { id: 'default', label: 'Default' },
          { id: 'dark', label: 'Dark' },
        ]}
        current="dark"
        onSelect={() => undefined}
      />,
    );
    expect(screen.getByRole('button')).toHaveTextContent('Dark');
  });
});
