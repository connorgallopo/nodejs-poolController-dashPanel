import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { noop } from '@/lib/noop';
import type { CircuitGroup } from '@/lib/schemas';

interface CircuitGroupCardProps {
  data: CircuitGroup;
  onToggle?: (next: boolean) => void;
}

// Circuit group — IntelliCenter "macros" that flip multiple circuits
// at once (e.g. Pool + Cleaner + Light combos). Toggle is a single
// `setCircuitGroupState` request when wired up in M4.
export function CircuitGroupCard({ data, onToggle }: CircuitGroupCardProps) {
  const memberCount = data.circuits?.length ?? 0;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">{data.name ?? `Group ${data.id}`}</CardTitle>
        <Switch
          checked={data.isOn ?? false}
          onCheckedChange={onToggle ?? noop}
          aria-label={`Toggle ${data.name ?? 'group'}`}
        />
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-xs">
          {memberCount} {memberCount === 1 ? 'circuit' : 'circuits'}
        </p>
      </CardContent>
    </Card>
  );
}
