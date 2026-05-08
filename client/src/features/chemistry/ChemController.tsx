import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChemController as ChemControllerData } from '@/lib/schemas';

interface ChemControllerProps {
  data: ChemControllerData;
}

// Top-level chem controller card. Surfaces saturation index, alkalinity,
// and the body it's bound to. The pH/ORP detail panels render below.
export function ChemController({ data }: ChemControllerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{data.name ?? `Chem Controller ${data.id}`}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 text-sm">
        <Stat label="Saturation Index" value={data.saturationIndex} />
        <Stat label="Alkalinity" value={data.alkalinity} unit="ppm" />
        <Stat label="Calcium" value={data.calciumHardness} unit="ppm" />
        <Stat label="CYA" value={data.cyanuricAcid} unit="ppm" />
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, unit }: { label: string; value: number | undefined; unit?: string }) {
  return (
    <div>
      <div className="text-muted-foreground text-[10px] uppercase tracking-wide">{label}</div>
      <div className="font-semibold tabular-nums">
        {value != null ? `${value}${unit ? ` ${unit}` : ''}` : '—'}
      </div>
    </div>
  );
}
