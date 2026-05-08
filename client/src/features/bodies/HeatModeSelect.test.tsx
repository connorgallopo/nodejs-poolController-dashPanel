import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeatModeSelect } from './HeatModeSelect';

describe('HeatModeSelect', () => {
  it('renders the active option label on the trigger', () => {
    render(
      <HeatModeSelect
        options={[
          { val: 0, name: 'off', desc: 'Off' },
          { val: 1, name: 'heater', desc: 'Heater' },
        ]}
        value={1}
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Heater');
  });
});
