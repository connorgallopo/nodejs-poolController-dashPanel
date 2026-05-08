import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useLightGroupMutation } from '@/lib/mutations';
import type { LightGroup } from '@/lib/schemas';

interface LightGroupCardProps {
  data: LightGroup;
  onToggle?: (next: boolean) => void;
}

// Light group — IntelliBrite groups, IntelliCenter color groups, and the
// AquaLink WaterColors macros all flow through this card. The active
// theme is shown but editing it lives in a dedicated theme picker (M5a).
export function LightGroupCard({ data, onToggle }: LightGroupCardProps) {
  const mutation = useLightGroupMutation();
  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next);
    else mutation.mutate({ id: data.id, isOn: next });
  };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">{data.name ?? `Light Group ${data.id}`}</CardTitle>
        <Switch
          checked={data.isOn ?? false}
          onCheckedChange={handleToggle}
          aria-label={`Toggle ${data.name ?? 'light group'}`}
        />
      </CardHeader>
      <CardContent>
        <div className="text-muted-foreground text-xs">
          {data.lightingTheme?.desc ?? data.lightingTheme?.name ?? 'No theme'}
        </div>
      </CardContent>
    </Card>
  );
}
