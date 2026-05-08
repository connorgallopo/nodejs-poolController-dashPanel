import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Circuit, CircuitGroup, Feature } from '@/lib/schemas';
import { CircuitTile } from './CircuitTile';
import { FeatureTile } from './FeatureTile';
import { CircuitGroupCard } from './CircuitGroupCard';

// Composes circuits, features, and circuit groups into a single panel.
// Each subsection only renders when its cache slice has entries so the
// panel collapses cleanly on smaller controllers.
export function CircuitsPanel() {
  const { data: circuits } = useQuery<Circuit[]>({
    queryKey: ['circuits'],
    queryFn: () => Promise.resolve([] as Circuit[]),
  });
  const { data: features } = useQuery<Feature[]>({
    queryKey: ['features'],
    queryFn: () => Promise.resolve([] as Feature[]),
  });
  const { data: groups } = useQuery<CircuitGroup[]>({
    queryKey: ['circuitGroups'],
    queryFn: () => Promise.resolve([] as CircuitGroup[]),
  });

  // The dashboard hides "system" circuits — Spa/Pool live in the body cards
  // already, and the long tail of utility circuits clutters the grid.
  const userCircuits = (circuits ?? []).filter((c) => c.showInFeatures !== false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Circuits & Features</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {userCircuits.length === 0 &&
        (features?.length ?? 0) === 0 &&
        (groups?.length ?? 0) === 0 ? (
          <p className="text-muted-foreground text-xs">Waiting for circuit data…</p>
        ) : null}
        {userCircuits.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {userCircuits.map((circuit) => (
              <CircuitTile key={circuit.id} data={circuit} />
            ))}
          </div>
        ) : null}
        {features && features.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {features.map((feature) => (
              <FeatureTile key={feature.id} data={feature} />
            ))}
          </div>
        ) : null}
        {groups && groups.length > 0 ? (
          <div className="space-y-2">
            {groups.map((group) => (
              <CircuitGroupCard key={group.id} data={group} />
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
