import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useCircuitMutation } from '@/lib/mutations';
import type { Circuit } from '@/lib/schemas';

interface CircuitTileProps {
  data: Circuit;
  // Tests can override the toggle handler; production code lets the tile
  // wire itself to the cache via the default mutation.
  onToggle?: (next: boolean) => void;
}

// One-tap circuit tile (Pool Light, Spa, Cleaner, etc). Real-time state
// flows through TanStack cache; the toggle dispatches a useCircuitMutation
// which handles the optimistic-update lifecycle from spec §7.1.
export function CircuitTile({ data, onToggle }: CircuitTileProps) {
  const mutation = useCircuitMutation();
  const isOn = typeof data.isOn === 'boolean' ? data.isOn : false;
  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next);
    else mutation.mutate({ id: data.id, isOn: next });
  };
  return (
    <Card className="flex flex-row items-center justify-between p-3">
      <div>
        <div className="text-sm font-medium">{data.name ?? `Circuit ${data.id}`}</div>
        <div className="text-muted-foreground text-xs">id: {data.id}</div>
      </div>
      <Switch
        checked={isOn}
        onCheckedChange={handleToggle}
        aria-label={`Toggle ${data.name ?? `circuit ${data.id}`}`}
      />
    </Card>
  );
}
