import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useCircuitGroupMutation } from '@/lib/mutations';
import type { CircuitGroup } from '@/lib/schemas';

interface CircuitGroupCardProps {
  data: CircuitGroup;
  onToggle?: (next: boolean) => void;
}

// Circuit group — IntelliCenter "macros" that flip multiple circuits
// at once (e.g. Pool + Cleaner + Light combos). The setState endpoint
// accepts the group id directly.
export function CircuitGroupCard({ data, onToggle }: CircuitGroupCardProps) {
  const mutation = useCircuitGroupMutation();
  const memberCount = data.circuits?.length ?? 0;
  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next);
    else mutation.mutate({ id: data.id, isOn: next });
  };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">{data.name ?? `Group ${data.id}`}</CardTitle>
        <Switch
          checked={data.isOn ?? false}
          onCheckedChange={handleToggle}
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
