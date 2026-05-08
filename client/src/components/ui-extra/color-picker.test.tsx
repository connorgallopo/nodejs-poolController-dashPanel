import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorPicker, type ColorPreset } from './color-picker';

const PRESETS: ColorPreset[] = [
  { name: 'Blue', hex: '#1d4ed8' },
  { name: 'Green', hex: '#15803d' },
  { name: 'Red', hex: '#b91c1c' },
];

describe('ColorPicker', () => {
  it('fires onSelect with the preset name and hex when a swatch is clicked', async () => {
    const user = userEvent.setup();
    const handleSelect = vi.fn();
    render(<ColorPicker presets={PRESETS} onSelect={handleSelect} aria-label="Light color" />);
    await user.click(screen.getByRole('button', { name: 'Light color' }));
    await user.click(screen.getByRole('button', { name: 'Green' }));
    expect(handleSelect).toHaveBeenCalledWith('Green', '#15803d');
  });

  it('renders the currently-selected preset label on the trigger', () => {
    render(
      <ColorPicker
        presets={PRESETS}
        value="Red"
        onSelect={() => undefined}
        aria-label="Light color"
      />,
    );
    expect(screen.getByRole('button', { name: 'Light color' })).toHaveTextContent('Red');
  });
});
