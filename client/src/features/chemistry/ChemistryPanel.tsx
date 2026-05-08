import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  ChemController as ChemControllerData,
  ChemDoser as ChemDoserData,
  Chlorinator,
} from '@/lib/schemas';
import { ChemController } from './ChemController';
import { ChemDoser } from './ChemDoser';
import { ChlorinatorCard } from './ChlorinatorCard';

// Top-level chemistry tab. Controllers and chlorinators are seeded into the
// cache as `chemistry/controller/<id>` and `chemistry/chlorinator/<id>` from
// useSocketSync; we walk the cache by id range to assemble the lists since
// the events stream individually rather than as bulk arrays.
//
// Tests can pass `controllers`/`chlorinators` directly to bypass the cache
// lookup; production code should leave them undefined.
interface ChemistryPanelProps {
  controllers?: ChemControllerData[];
  chlorinators?: Chlorinator[];
  dosers?: ChemDoserData[];
}

const MAX_ID_SCAN = 8;

function collectById<T>(qc: ReturnType<typeof useQueryClient>, prefix: string[]): T[] {
  const list: T[] = [];
  for (let id = 1; id <= MAX_ID_SCAN; id += 1) {
    const value = qc.getQueryData<T>([...prefix, id]);
    if (value) list.push(value);
  }
  return list;
}

export function ChemistryPanel({ controllers, chlorinators, dosers }: ChemistryPanelProps) {
  const qc = useQueryClient();

  // useQuery with no fetcher returns whatever's been set via setQueryData,
  // re-rendering on cache change. We don't actually have flat array keys for
  // chemistry — broadcasts land at ['chemistry','controller',id] etc. — so we
  // subscribe to a synthetic ['chemistry','index'] key that useSocketSync
  // bumps and walk the cache here.
  useQuery({
    queryKey: ['chemistry', 'index'],
    queryFn: () => Promise.resolve(0),
  });

  const controllersResolved =
    controllers ?? collectById<ChemControllerData>(qc, ['chemistry', 'controller']);
  const chlorinatorsResolved =
    chlorinators ?? collectById<Chlorinator>(qc, ['chemistry', 'chlorinator']);
  const dosersResolved = dosers ?? collectById<ChemDoserData>(qc, ['chemistry', 'doser']);

  if (
    controllersResolved.length === 0 &&
    chlorinatorsResolved.length === 0 &&
    dosersResolved.length === 0
  ) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Chemistry</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">No chemistry equipment detected.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Chemistry</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="controllers" className="w-full">
          <TabsList>
            <TabsTrigger value="controllers">Chem ({controllersResolved.length})</TabsTrigger>
            <TabsTrigger value="chlorinators">
              Chlorinators ({chlorinatorsResolved.length})
            </TabsTrigger>
            <TabsTrigger value="dosers">Dosers ({dosersResolved.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="controllers" className="space-y-2">
            {controllersResolved.map((controller) => (
              <ChemController key={controller.id} data={controller} />
            ))}
          </TabsContent>
          <TabsContent value="chlorinators" className="space-y-2">
            {chlorinatorsResolved.map((chlorinator) => (
              <ChlorinatorCard key={chlorinator.id} data={chlorinator} />
            ))}
          </TabsContent>
          <TabsContent value="dosers" className="space-y-2">
            {dosersResolved.map((doser) => (
              <ChemDoser key={doser.id} data={doser} />
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
