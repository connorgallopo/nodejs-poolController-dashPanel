import { Card } from '@/components/ui/card';
import type { Equipment } from '@/lib/schemas';

interface AppHeaderProps {
  equipment: Equipment;
}

// Top app bar — logo, controller name/model, and slot for connection
// status + theme picker. Wired up for real in M4.
export function AppHeader({ equipment }: AppHeaderProps) {
  const label = equipment.name ?? equipment.model ?? equipment.controllerType ?? 'dashPanel';
  return (
    <Card className="flex flex-row items-center justify-between p-4">
      <div>
        <h1 className="text-base font-semibold">{label}</h1>
        {equipment.softwareVersion ? (
          <p className="text-muted-foreground text-xs">v{equipment.softwareVersion}</p>
        ) : null}
      </div>
    </Card>
  );
}
