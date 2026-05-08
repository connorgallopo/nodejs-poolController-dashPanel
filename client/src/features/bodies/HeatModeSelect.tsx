import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface HeatModeOption {
  val: number;
  name: string;
  desc?: string;
}

interface HeatModeSelectProps {
  options: HeatModeOption[];
  value: number;
  onChange?: (val: number) => void;
}

// Heat mode dropdown. Options are derived from the controller's
// `heaterOptions` block so unsupported modes never show up.
export function HeatModeSelect({ options, value, onChange }: HeatModeSelectProps) {
  return (
    <Select value={String(value)} onValueChange={(next) => onChange?.(Number(next))}>
      <SelectTrigger className="w-40">
        <SelectValue placeholder="Heat mode" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.val} value={String(option.val)}>
            {option.desc ?? option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
