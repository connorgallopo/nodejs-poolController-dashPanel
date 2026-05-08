import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { ChemTank as ChemTankData } from '@/lib/schemas';

interface ChemTankProps {
  data: ChemTankData;
  label?: string;
}

// Tank fill indicator for pH/ORP reagent reservoirs. The pourable level
// is reported as a percentage; capacity provides the absolute reference
// for refill alerts in M4.
export function ChemTank({ data, label = 'Tank' }: ChemTankProps) {
  const percent =
    typeof data.level === 'number' && typeof data.capacity === 'number' && data.capacity > 0
      ? Math.round((data.level / data.capacity) * 100)
      : (data.level ?? 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <Progress value={percent} aria-label={`${label} fill level`} />
        <div className="text-xs tabular-nums">{percent}% remaining</div>
      </CardContent>
    </Card>
  );
}
