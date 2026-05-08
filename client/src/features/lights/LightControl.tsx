import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useLightPowerMutation } from '@/lib/mutations';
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

// Single light tile. The palette icon (color picker) lives in
// LightColorPicker; this component covers on/off plus the active theme.
// Toggling fires the same circuit-setState path as a regular circuit.
export function LightControl({ data, onToggle }: LightControlProps) {
  const mutation = useLightPowerMutation();
  const themeLabel = readThemeLabel(data.lightingTheme);
  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next);
    else mutation.mutate({ id: data.id, isOn: next });
  };
  return (
    <Card className="flex flex-row items-center justify-between p-3">
      <div>
        <div className="text-sm font-medium">{data.name ?? `Light ${data.id}`}</div>
        {themeLabel ? <div className="text-muted-foreground text-xs">{themeLabel}</div> : null}
      </div>
      <Switch
        checked={data.isOn ?? false}
        onCheckedChange={handleToggle}
        aria-label={`Toggle ${data.name ?? 'light'}`}
      />
    </Card>
  );
}
