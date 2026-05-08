import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Pump } from '@/lib/schemas';
import { PumpCard } from './PumpCard';

// Stack of pump status cards. Pumps are read-only on the dashboard; the
// per-pump configuration sheet lands in M5b.
export function PumpsPanel() {
  const { data: pumps } = useQuery<Pump[]>({
    queryKey: ['pumps'],
    queryFn: () => Promise.resolve([] as Pump[]),
  });

  if (!pumps?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pumps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">No pumps detected.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {pumps.map((pump) => (
        <PumpCard key={pump.id} data={pump} />
      ))}
    </div>
  );
}
