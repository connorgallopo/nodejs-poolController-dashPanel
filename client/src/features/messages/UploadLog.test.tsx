import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { UploadLog } from './UploadLog';

describe('UploadLog', () => {
  it('shows an error if no file is selected', () => {
    render(<UploadLog />);
    fireEvent.click(screen.getByRole('button', { name: /Begin Processing File/ }));
    expect(screen.getByText(/Choose a log file/)).toBeInTheDocument();
  });
});
