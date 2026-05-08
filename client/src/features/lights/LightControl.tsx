import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { noop } from '@/lib/noop';
import type { Circuit } from '@/lib/schemas';

interface LightControlProps {
  data: Circuit;
  onToggle?: (next: boolean) => void;
}

// `lightingTheme` is `z.unknown()` in the schema because IntelliCenter,
// IntelliBrite, and AquaLink all surface it differently. Pull the
// human-readable label defensively without forcing a wider schema change.
function readThemeLabel(theme: unknown): string | undefined {
  if (!theme || typeof theme !== 'object') return undefined;
  const t = theme as Record<string, unknown>;
  const desc = typeof t.desc === 'string' ? t.desc : undefined;
  const name = typeof t.name === 'string' ? t.name : undefined;
  return desc ?? name;
}

// Single light tile. The palette icon (color picker) sits in
// LightColorPicker; this component covers on/off plus the active theme.
export function LightControl({ data, onToggle }: LightControlProps) {
  const themeLabel = readThemeLabel(data.lightingTheme);
  return (
    <Card className="flex flex-row items-center justify-between p-3">
      <div>
        <div className="text-sm font-medium">{data.name ?? `Light ${data.id}`}</div>
        {themeLabel ? <div className="text-muted-foreground text-xs">{themeLabel}</div> : null}
      </div>
      <Switch
        checked={data.isOn ?? false}
        onCheckedChange={onToggle ?? noop}
        aria-label={`Toggle ${data.name ?? 'light'}`}
      />
    </Card>
  );
}
