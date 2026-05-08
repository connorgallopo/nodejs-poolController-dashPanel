import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export interface ColorPreset {
  name: string;
  hex: string;
}

interface ColorPickerProps {
  presets: ColorPreset[];
  value?: string; // currently selected preset name
  onSelect: (name: string, hex: string) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

// Preset-driven color swatch picker. Light groups, IntelliBrite scenes,
// and AquaLink WaterColors all need a "pick from a fixed palette" UX,
// not a free-form color wheel. This wraps shadcn Popover so the trigger
// can sit anywhere a button fits.
export function ColorPicker({
  presets,
  value,
  onSelect,
  disabled = false,
  className,
  'aria-label': ariaLabel = 'Pick color',
}: ColorPickerProps) {
  const selected = presets.find((preset) => preset.name === value);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn('gap-2', className)}
        >
          <span
            aria-hidden="true"
            className="size-4 rounded-full border border-border"
            style={{ backgroundColor: selected?.hex ?? 'transparent' }}
          />
          <span className="text-xs">{selected?.name ?? 'Select'}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" role="dialog" aria-label="Color presets">
        <div className="grid grid-cols-6 gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              title={preset.name}
              aria-label={preset.name}
              aria-pressed={preset.name === value}
              onClick={() => onSelect(preset.name, preset.hex)}
              className={cn(
                'size-7 rounded-full border border-border transition-transform hover:scale-110',
                preset.name === value && 'ring-2 ring-ring ring-offset-1',
              )}
              style={{ backgroundColor: preset.hex }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
