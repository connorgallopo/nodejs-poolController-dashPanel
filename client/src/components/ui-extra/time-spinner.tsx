import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';

interface TimeSpinnerProps {
  value: string; // expects HH:mm
  onChange: (next: string) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

// Thin wrapper around the native time input. Schedules and start/stop
// pickers use this everywhere; keeping a dedicated component lets us swap
// in a richer picker later without touching every caller.
export function TimeSpinner({
  value,
  onChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: TimeSpinnerProps) {
  return (
    <Input
      type="time"
      value={value}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
      className={cn('h-8 w-28', className)}
    />
  );
}
