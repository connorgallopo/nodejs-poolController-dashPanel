import { ValueSpinner } from '@/components/ui-extra/value-spinner';
import { Label } from '@/components/ui/label';

interface TempControlProps {
  bodyId: number;
  setPoint: number;
  unit?: 'F' | 'C';
  onChange?: (next: number) => void;
}

// Setpoint editor — wraps ValueSpinner with body-appropriate min/max.
// IntelliCenter clamps to 40-104F; we surface those bounds via props.
export function TempControl({ bodyId, setPoint, unit = 'F', onChange }: TempControlProps) {
  const min = unit === 'F' ? 40 : 4;
  const max = unit === 'F' ? 104 : 40;
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={`setpoint-${bodyId}`}>Setpoint</Label>
      <ValueSpinner
        value={setPoint}
        onChange={onChange ?? (() => undefined)}
        min={min}
        max={max}
        aria-label={`Body ${bodyId} setpoint`}
      />
      <span className="text-muted-foreground text-xs">°{unit}</span>
    </div>
  );
}
