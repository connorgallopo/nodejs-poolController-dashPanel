import { ColorPicker, type ColorPreset } from '@/components/ui-extra/color-picker';

interface LightColorPickerProps {
  presets: ColorPreset[];
  value?: string;
  onSelect: (name: string, hex: string) => void;
  disabled?: boolean;
}

// Light-specific wrapper around ColorPicker. M4 will hand it the
// IntelliBrite/AquaLink/WaterColors preset list pulled from constants.
export function LightColorPicker({ presets, value, onSelect, disabled }: LightColorPickerProps) {
  return (
    <ColorPicker
      presets={presets}
      {...(value !== undefined ? { value } : {})}
      onSelect={onSelect}
      {...(disabled !== undefined ? { disabled } : {})}
      aria-label="Light color"
    />
  );
}
