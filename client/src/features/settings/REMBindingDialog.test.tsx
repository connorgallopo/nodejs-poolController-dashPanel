import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { REMBindingDialog } from './REMBindingDialog';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const server = setupServer(
  http.get('http://localhost:5150/config/options/rem/servers', () =>
    HttpResponse.json({ servers: [{ uuid: 'srv-1', name: 'REM Server 1', devices: [] }] }),
  ),
);

beforeEach(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.close());

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('REMBindingDialog', () => {
  it('does not render when closed', () => {
    wrap(<REMBindingDialog open={false} onOpenChange={() => undefined} />);
    expect(screen.queryByText('REM Binding')).not.toBeInTheDocument();
  });

  it('lists servers when open', async () => {
    wrap(<REMBindingDialog open={true} onOpenChange={() => undefined} />);
    expect(screen.getAllByText('REM Binding').length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getByLabelText('Connection')).toBeInTheDocument());
  });
});
