import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClearDelaysMutation } from '@/lib/mutations';
import { useConnectionStatus } from '@/lib/connectionStatus';
import type { Delays } from '@/lib/schemas';
import { SystemDelaysCard } from './SystemDelaysCard';

// System delays panel — surfaces the current delays card with a Cancel
// button when any delay is active. The button is disabled while the socket
// is disconnected so users get clear feedback that the action won't reach
// the controller.
export function SystemDelaysPanel() {
  const { data } = useQuery<Delays>({
    queryKey: ['system', 'delays'],
    queryFn: () => Promise.resolve({} as Delays),
  });
  const clear = useClearDelaysMutation();
  const status = useConnectionStatus();

  const flags = data ?? {};
  const anyActive =
    flags.valveDelay ||
    flags.heaterStartupDelay ||
    flags.heaterCooldownDelay ||
    flags.cleanerStartDelay ||
    flags.cleanerSolarDelay;

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">System Delays</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Waiting for delay data…</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      <SystemDelaysCard data={data} />
      {anyActive ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => clear.mutate()}
          disabled={status !== 'connected'}
        >
          Cancel Delays
        </Button>
      ) : null}
    </div>
  );
}
