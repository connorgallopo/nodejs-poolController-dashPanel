import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChemDoser as ChemDoserData } from '@/lib/schemas';

interface ChemDoserProps {
  data: ChemDoserData;
}

// Standalone doser card (REM Chem peristaltic dosers). When wired into a
// chem controller the pH/ORP substates use ChemLevel directly.
export function ChemDoser({ data }: ChemDoserProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Doser ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-xs">Status</span>
          <span className="font-medium">
            {data.isDosing ? 'Dosing' : (data.status?.desc ?? 'Idle')}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-xs">Level</span>
          <span className="font-medium tabular-nums">{data.level ?? '—'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-xs">Setpoint</span>
          <span className="font-medium tabular-nums">{data.setpoint ?? '—'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
