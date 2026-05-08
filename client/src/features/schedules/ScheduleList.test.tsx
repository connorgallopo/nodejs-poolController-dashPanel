import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScheduleList } from './ScheduleList';

describe('ScheduleList', () => {
  it('renders one card per schedule', () => {
    render(
      <ScheduleList
        schedules={[
          { id: 1, display: 'Daily 6am-8am', isActive: true },
          { id: 2, display: 'Weekend 10am', isActive: false },
        ]}
      />,
    );
    expect(screen.getByText('Schedule 1')).toBeInTheDocument();
    expect(screen.getByText('Schedule 2')).toBeInTheDocument();
  });

  it('renders an empty-state message when the list is empty', () => {
    render(<ScheduleList schedules={[]} />);
    expect(screen.getByText('No schedules configured.')).toBeInTheDocument();
  });
});
