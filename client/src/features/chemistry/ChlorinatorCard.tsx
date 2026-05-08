import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Chlorinator } from '@/lib/schemas';

interface ChlorinatorCardProps {
  data: Chlorinator;
}

// Salt chlorinator card. The salt-level bar warns at low/high readings;
// thresholds get applied in M4 once we wire alarms in.
export function ChlorinatorCard({ data }: ChlorinatorCardProps) {
  const output = data.currentOutput ?? 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Chlorinator ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <div className="text-muted-foreground text-xs">Output</div>
          <Progress value={output} aria-label="Current output" />
          <div className="mt-1 text-xs tabular-nums">
            {output}% / target {data.targetOutput ?? 0}%
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-xs">Salt</span>
          <span className="font-medium tabular-nums">
            {data.saltLevel != null ? `${data.saltLevel} ppm` : '—'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
