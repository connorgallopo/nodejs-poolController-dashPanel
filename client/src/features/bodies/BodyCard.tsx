import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { noop } from '@/lib/noop';
import type { Body } from '@/lib/schemas';

interface BodyCardProps {
  data: Body;
  onToggle?: (next: boolean) => void;
}

// Per-body summary tile (Spa, Pool, etc). Shows current temp + setpoint and
// gives a one-tap on/off toggle. Real wiring lands in M4.
export function BodyCard({ data, onToggle }: BodyCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">{data.name ?? `Body ${data.id}`}</CardTitle>
        <Switch
          checked={data.isOn ?? false}
          onCheckedChange={onToggle ?? noop}
          aria-label={`Toggle ${data.name ?? 'body'}`}
        />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold tabular-nums">
            {data.temp != null ? `${data.temp}°` : '—'}
          </span>
          {data.setPoint != null ? (
            <span className="text-muted-foreground text-xs">set {data.setPoint}°</span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
