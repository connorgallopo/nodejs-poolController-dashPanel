import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeatureTile } from './FeatureTile';

describe('FeatureTile', () => {
  it('renders feature name', () => {
    render(<FeatureTile data={{ id: 129, name: 'Cleaner', isOn: false }} />);
    expect(screen.getByText('Cleaner')).toBeInTheDocument();
  });
});
