import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { noop } from '@/lib/noop';
import type { Schedule } from '@/lib/schemas';

interface ScheduleCardProps {
  data: Schedule;
  onToggle?: (next: boolean) => void;
}

// Single schedule entry. `display` is provided by the controller as a
// pre-formatted string ("Mon-Fri 6am-8am") which keeps the tile cheap.
export function ScheduleCard({ data, onToggle }: ScheduleCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">Schedule {data.id}</CardTitle>
        <Switch
          checked={data.isActive ?? false}
          onCheckedChange={onToggle ?? noop}
          aria-label={`Toggle schedule ${data.id}`}
        />
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-xs">{data.display ?? 'No schedule'}</p>
      </CardContent>
    </Card>
  );
}
