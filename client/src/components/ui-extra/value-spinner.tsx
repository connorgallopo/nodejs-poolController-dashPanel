import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';

interface ValueSpinnerProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

// A numeric spinner with +/- buttons flanking a free-typing number input.
// Built on top of shadcn primitives so it inherits theming. Pool equipment
// values (set points, schedule timings, dose amounts) use this everywhere.
export function ValueSpinner({
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: ValueSpinnerProps) {
  const clamp = (n: number) => {
    if (typeof min === 'number' && n < min) return min;
    if (typeof max === 'number' && n > max) return max;
    return n;
  };

  const decrement = () => onChange(clamp(value - step));
  const increment = () => onChange(clamp(value + step));

  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      role="group"
      aria-label={ariaLabel}
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={decrement}
        disabled={disabled || (typeof min === 'number' && value <= min)}
        aria-label="Decrease"
      >
        <Minus />
      </Button>
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const parsed = Number(event.target.value);
          if (Number.isFinite(parsed)) onChange(clamp(parsed));
        }}
        className="h-8 w-16 text-center"
      />
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={increment}
        disabled={disabled || (typeof max === 'number' && value >= max)}
        aria-label="Increase"
      >
        <Plus />
      </Button>
    </div>
  );
}
