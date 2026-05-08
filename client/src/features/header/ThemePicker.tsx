import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export interface ThemeOption {
  id: string;
  label: string;
}

interface ThemePickerProps {
  themes: ThemeOption[];
  current: string;
  onSelect: (themeId: string) => void;
}

// Theme switcher dropdown. The legacy app had ~12 SCSS themes; M4 will
// reduce that to a smaller curated set and wire it through ThemeProvider.
export function ThemePicker({ themes, current, onSelect }: ThemePickerProps) {
  const active = themes.find((theme) => theme.id === current);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          {active?.label ?? 'Theme'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((theme) => (
          <DropdownMenuItem key={theme.id} onSelect={() => onSelect(theme.id)}>
            {theme.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
