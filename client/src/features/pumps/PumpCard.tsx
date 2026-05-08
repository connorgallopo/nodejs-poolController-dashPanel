import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Pump } from '@/lib/schemas';

interface PumpCardProps {
  data: Pump;
}

// Pump status panel. Shows live RPM, watts, and flow. Editing pump
// circuits/programs lives in a sheet opened from this card in M4.
export function PumpCard({ data }: PumpCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Pump ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2 text-sm tabular-nums">
        <Stat label="RPM" value={data.rpm} />
        <Stat label="Watts" value={data.watts} />
        <Stat label="GPM" value={data.flow} />
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number | undefined }) {
  return (
    <div>
      <div className="text-muted-foreground text-[10px] uppercase tracking-wide">{label}</div>
      <div className="font-semibold">{value ?? '—'}</div>
    </div>
  );
}
