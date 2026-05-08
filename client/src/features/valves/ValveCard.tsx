import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Valve } from '@/lib/schemas';

interface ValveCardProps {
  data: Valve;
}

// Valve status — diverter valves rotate between A and B positions
// based on whichever circuit is currently active. We surface the
// current position so technicians can confirm hardware is responding.
export function ValveCard({ data }: ValveCardProps) {
  const positionLabel =
    typeof data.isDiverted === 'boolean' ? (data.isDiverted ? 'Diverted' : 'Bypass') : '—';
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Valve ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-muted-foreground text-xs">Position</div>
        <div className="text-base font-semibold">{positionLabel}</div>
      </CardContent>
    </Card>
  );
}
