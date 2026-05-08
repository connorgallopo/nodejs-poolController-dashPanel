import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { getStoredTheme, setStoredTheme, useStoredTheme } from '@/lib/localStorage';

const OPTIONS: Array<{ id: 'light' | 'dark'; label: string }> = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

// Theme switcher — collapsed from ~12 SCSS themes to a curated light/dark
// pair (per spec §6.1 M5a). Reads/writes through the localStorage hooks so
// ThemeProvider picks up changes immediately.
export function ThemePicker() {
  const stored = useStoredTheme();
  const current = stored ?? getStoredTheme() ?? 'light';
  const active = OPTIONS.find((option) => option.id === current);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Theme">
          {active?.label ?? 'Theme'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS.map((option) => (
          <DropdownMenuItem key={option.id} onSelect={() => setStoredTheme(option.id)}>
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
