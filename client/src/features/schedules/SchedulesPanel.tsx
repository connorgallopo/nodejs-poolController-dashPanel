import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Schedule } from '@/lib/schemas';
import { ScheduleList } from './ScheduleList';

// Schedules panel. Read-only on the dashboard — full schedule editing is
// part of the M5a config screens. Currently active schedules are sorted to
// the top so a glance shows what's running.
export function SchedulesPanel() {
  const { data: schedules } = useQuery<Schedule[]>({
    queryKey: ['schedules'],
    queryFn: () => Promise.resolve([] as Schedule[]),
  });

  const list = schedules ?? [];
  const sorted = [...list].sort((a, b) => Number(b.isOn ?? false) - Number(a.isOn ?? false));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Schedules</CardTitle>
      </CardHeader>
      <CardContent>
        <ScheduleList schedules={sorted} />
      </CardContent>
    </Card>
  );
}
