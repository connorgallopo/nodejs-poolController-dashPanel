import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Valve } from '@/lib/schemas';
import { ValveCard } from './ValveCard';

// Diverter and intake/return valves. Display-only on the dashboard; the
// motorized valve toggles live behind the per-valve config sheet.
export function ValvesPanel() {
  const { data: valves } = useQuery<Valve[]>({
    queryKey: ['valves'],
    queryFn: () => Promise.resolve([] as Valve[]),
  });

  if (!valves?.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Valves</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {valves.map((valve) => (
          <ValveCard key={valve.id} data={valve} />
        ))}
      </CardContent>
    </Card>
  );
}
