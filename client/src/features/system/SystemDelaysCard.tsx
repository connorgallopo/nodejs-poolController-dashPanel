import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Delays } from '@/lib/schemas';

interface SystemDelaysCardProps {
  data: Delays;
  onCancel?: () => void;
}

// Surfaces the controller's active delay flags (valve, heater startup,
// cleaner, etc). The Cancel Delay button hooks up to the panel-mode
// command in M4; here we just render the state.
export function SystemDelaysCard({ data }: SystemDelaysCardProps) {
  const flags: Array<[label: string, active: boolean | undefined]> = [
    ['Valve', data.valveDelay],
    ['Heater Startup', data.heaterStartupDelay],
    ['Heater Cooldown', data.heaterCooldownDelay],
    ['Cleaner Start', data.cleanerStartDelay],
    ['Cleaner Solar', data.cleanerSolarDelay],
  ];
  const anyActive = flags.some(([, active]) => active);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">System Delays</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {anyActive ? (
          <ul className="space-y-1">
            {flags
              .filter(([, active]) => active)
              .map(([label]) => (
                <li key={label} className="text-muted-foreground text-xs">
                  • {label}
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-xs">No active delays.</p>
        )}
        {data.delayTime != null ? (
          <p className="text-muted-foreground text-xs">{data.delayTime}s remaining</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
