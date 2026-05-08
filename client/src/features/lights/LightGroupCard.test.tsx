import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LightGroupCard } from './LightGroupCard';

describe('LightGroupCard', () => {
  it('renders the group name and current theme', () => {
    render(
      <LightGroupCard
        data={{
          id: 192,
          name: 'Backyard',
          isOn: true,
          lightingTheme: { val: 5, name: 'sunset', desc: 'Sunset' },
        }}
      />,
    );
    expect(screen.getByText('Backyard')).toBeInTheDocument();
    expect(screen.getByText('Sunset')).toBeInTheDocument();
  });
});
