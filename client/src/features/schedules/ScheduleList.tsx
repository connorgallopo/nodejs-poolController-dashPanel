import type { Schedule } from '@/lib/schemas';
import { ScheduleCard } from './ScheduleCard';

interface ScheduleListProps {
  schedules: Schedule[];
  onToggle?: (id: number, next: boolean) => void;
}

// Stack of schedule cards. Sorting/grouping by body or circuit lands in M4
// once we have the full schedule editor behaviors wired up.
export function ScheduleList({ schedules, onToggle }: ScheduleListProps) {
  if (schedules.length === 0) {
    return <p className="text-muted-foreground text-sm">No schedules configured.</p>;
  }
  return (
    <div className="space-y-2">
      {schedules.map((schedule) => (
        <ScheduleCard
          key={schedule.id}
          data={schedule}
          onToggle={(next) => onToggle?.(schedule.id, next)}
        />
      ))}
    </div>
  );
}
