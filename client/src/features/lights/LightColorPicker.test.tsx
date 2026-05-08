import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LightColorPicker } from './LightColorPicker';

describe('LightColorPicker', () => {
  it('renders the trigger with the light color label', () => {
    render(
      <LightColorPicker presets={[{ name: 'Blue', hex: '#1d4ed8' }]} onSelect={() => undefined} />,
    );
    expect(screen.getByRole('button', { name: 'Light color' })).toBeInTheDocument();
  });
});
