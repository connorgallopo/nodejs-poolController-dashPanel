import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { LoadQueue } from './LoadQueue';

describe('LoadQueue', () => {
  it('shows the loading state then renders fetched queues', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify([{ id: 1, name: 'foo', description: 'bar' }]), {
          status: 200,
        }),
      ),
    );
    const original = global.fetch;
    global.fetch = fetchMock;
    try {
      render(<LoadQueue onLoad={() => {}} />);
      expect(screen.getByText(/Loading queues/)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByRole('combobox', { name: /Saved queue/ })).toBeInTheDocument();
      });
    } finally {
      global.fetch = original;
    }
  });
});
