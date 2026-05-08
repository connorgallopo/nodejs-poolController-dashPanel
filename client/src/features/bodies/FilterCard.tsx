import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Filter } from '@/lib/schemas';

interface FilterCardProps {
  data: Filter;
}

// Filter status — current PSI and a "needs cleaning" indicator. The
// progress bar shows the rolling cleanliness score from the controller.
export function FilterCard({ data }: FilterCardProps) {
  const cleanliness = typeof data.needsCleaning === 'number' ? data.needsCleaning : 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Filter ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-2xl font-semibold tabular-nums">
          {data.psi != null ? `${data.psi} psi` : '—'}
        </div>
        <Progress value={cleanliness} aria-label="Cleaning needed" />
      </CardContent>
    </Card>
  );
}
