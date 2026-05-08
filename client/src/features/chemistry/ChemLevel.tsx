import type { ChemicalSubstate } from '@/lib/schemas';
import { cn } from '@/lib/cn';

interface ChemLevelProps {
  data: ChemicalSubstate;
  label: string; // 'pH' | 'ORP' | 'CL'
}

// Compact reading row for a single chemical (pH, ORP, CL). Color tints
// nudge users when the reading is far from setpoint; thresholds are
// hard-coded for now and tightened in M4 with real spec ranges.
export function ChemLevel({ data, label }: ChemLevelProps) {
  const reading = data.level;
  const setpoint = data.setpoint;
  const drift =
    typeof reading === 'number' && typeof setpoint === 'number' ? reading - setpoint : null;
  const tone = drift == null ? 'text-foreground' : Math.abs(drift) > 0.4 ? 'text-error' : 'text-ok';
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="text-muted-foreground text-xs uppercase tracking-wide">{label}</div>
      <div className="flex items-baseline gap-2">
        <span className={cn('text-xl font-semibold tabular-nums', tone)}>{reading ?? '—'}</span>
        {setpoint != null ? (
          <span className="text-muted-foreground text-xs">target {setpoint}</span>
        ) : null}
      </div>
    </div>
  );
}
