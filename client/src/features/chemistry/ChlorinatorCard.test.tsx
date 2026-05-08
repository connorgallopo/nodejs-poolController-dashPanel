import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChlorinatorCard } from './ChlorinatorCard';

describe('ChlorinatorCard', () => {
  it('renders the chlorinator name and salt level', () => {
    render(
      <ChlorinatorCard
        data={{ id: 1, name: 'IntelliChlor', currentOutput: 30, targetOutput: 50, saltLevel: 3200 }}
      />,
    );
    expect(screen.getByText('IntelliChlor')).toBeInTheDocument();
    expect(screen.getByText('3200 ppm')).toBeInTheDocument();
  });
});
