import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { SettingsDialog } from './SettingsDialog';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const server = setupServer(
  http.get('http://localhost:5150/security/status', () =>
    HttpResponse.json({
      enabled: false,
      hasPassword: false,
      lockUiStyle: 'LOCKED_VISIBLE',
    }),
  ),
);

beforeEach(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.close());

function wrap(node: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
}

describe('SettingsDialog', () => {
  it('renders nothing when closed', () => {
    wrap(<SettingsDialog open={false} onOpenChange={() => undefined} />);
    expect(screen.queryByText('Settings')).not.toBeInTheDocument();
  });

  it('renders the security tab when open', async () => {
    wrap(<SettingsDialog open={true} onOpenChange={() => undefined} />);
    expect(screen.getAllByText('Settings').length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.getByLabelText('Password')).toBeInTheDocument());
  });
});
