import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const DAYS = [
  { id: 'sun', label: 'Su' },
  { id: 'mon', label: 'M' },
  { id: 'tue', label: 'T' },
  { id: 'wed', label: 'W' },
  { id: 'thu', label: 'Th' },
  { id: 'fri', label: 'F' },
  { id: 'sat', label: 'Sa' },
] as const;

interface DaySelectorProps {
  value: string[];
  onChange: (days: string[]) => void;
  disabled?: boolean;
}

// Day-of-week toggles for schedule editing. Maps to njsPC's bitmask
// elsewhere in the app; that translation lives outside this component.
export function DaySelector({ value, onChange, disabled = false }: DaySelectorProps) {
  return (
    <ToggleGroup
      type="multiple"
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      aria-label="Schedule days"
    >
      {DAYS.map((day) => (
        <ToggleGroupItem key={day.id} value={day.id} aria-label={day.id}>
          {day.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
