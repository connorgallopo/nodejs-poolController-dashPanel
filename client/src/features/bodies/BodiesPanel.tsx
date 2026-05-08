import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Body, Filter } from '@/lib/schemas';
import { BodyCard } from './BodyCard';
import { FilterCard } from './FilterCard';

// Top-level bodies panel — composes one BodyCard per body plus the
// associated filter card. Bodies are seeded into the cache by useSocketSync
// from the controller's `body` broadcasts; this panel simply renders them.
export function BodiesPanel() {
  const { data: bodies } = useQuery<Body[]>({
    queryKey: ['bodies'],
    // We rely on socket broadcasts for hydration. Returning an empty array
    // keeps useQuery idle without forcing a stub fetch endpoint.
    queryFn: () => Promise.resolve([] as Body[]),
  });
  const { data: filters } = useQuery<Filter[]>({
    queryKey: ['filters'],
    queryFn: () => Promise.resolve([] as Filter[]),
  });

  if (!bodies?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Bodies</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Waiting for body data…</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {bodies.map((body) => (
        <BodyCard key={body.id} data={body} />
      ))}
      {filters?.map((filter) => (
        <FilterCard key={filter.id} data={filter} />
      ))}
    </div>
  );
}
