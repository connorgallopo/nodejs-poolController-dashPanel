import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Circuit, LightGroup } from '@/lib/schemas';
import { LightControl } from './LightControl';
import { LightGroupCard } from './LightGroupCard';

// IntelliCenter exposes individual lights as circuits with a `lightingTheme`
// property and groups them under `lightGroups` for synchronized themes. This
// panel surfaces both, hiding itself when neither is present.
export function LightsPanel() {
  const { data: circuits } = useQuery<Circuit[]>({
    queryKey: ['circuits'],
    queryFn: () => Promise.resolve([] as Circuit[]),
  });
  const { data: groups } = useQuery<LightGroup[]>({
    queryKey: ['lights', 'groups'],
    queryFn: () => Promise.resolve([] as LightGroup[]),
  });

  // A circuit is a light when it advertises a lightingTheme — independent of
  // type since IntelliCenter, IntelliBrite, and AquaLink each tag it
  // differently.
  const lights = (circuits ?? []).filter((c) => c.lightingTheme != null);

  if (lights.length === 0 && (groups?.length ?? 0) === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Lights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {lights.map((light) => (
          <LightControl key={light.id} data={light} />
        ))}
        {groups?.map((group) => (
          <LightGroupCard key={group.id} data={group} />
        ))}
      </CardContent>
    </Card>
  );
}
