import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { noop } from '@/lib/noop';
import type { Circuit } from '@/lib/schemas';

interface CircuitTileProps {
  data: Circuit;
  onToggle?: (next: boolean) => void;
}

// One-tap circuit tile (Pool Light, Spa, Cleaner, etc). Real-time state
// flows in via SocketProvider; commands fire through useCircuitToggle.
export function CircuitTile({ data, onToggle }: CircuitTileProps) {
  const isOn = typeof data.isOn === 'boolean' ? data.isOn : false;
  return (
    <Card className="flex flex-row items-center justify-between p-3">
      <div>
        <div className="text-sm font-medium">{data.name ?? `Circuit ${data.id}`}</div>
        <div className="text-muted-foreground text-xs">id: {data.id}</div>
      </div>
      <Switch
        checked={isOn}
        onCheckedChange={onToggle ?? noop}
        aria-label={`Toggle ${data.name ?? `circuit ${data.id}`}`}
      />
    </Card>
  );
}
