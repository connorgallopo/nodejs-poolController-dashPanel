import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LightControl } from './LightControl';

describe('LightControl', () => {
  it('renders the light name and active theme', () => {
    render(
      <LightControl
        data={{ id: 7, name: 'Pool Light', isOn: true, lightingTheme: { desc: 'Sunset' } }}
      />,
    );
    expect(screen.getByText('Pool Light')).toBeInTheDocument();
    expect(screen.getByText('Sunset')).toBeInTheDocument();
  });
});
