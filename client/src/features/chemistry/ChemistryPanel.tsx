import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ChemController as ChemControllerData, Chlorinator } from '@/lib/schemas';
import { ChemController } from './ChemController';
import { ChlorinatorCard } from './ChlorinatorCard';

interface ChemistryPanelProps {
  controllers: ChemControllerData[];
  chlorinators: Chlorinator[];
}

// Top-level chemistry tab. Splits IntelliChem-style controllers from
// salt cells; M4 will fold dosers and tank meters in beneath each.
export function ChemistryPanel({ controllers, chlorinators }: ChemistryPanelProps) {
  return (
    <Tabs defaultValue="controllers" className="w-full">
      <TabsList>
        <TabsTrigger value="controllers">Chem ({controllers.length})</TabsTrigger>
        <TabsTrigger value="chlorinators">Chlorinators ({chlorinators.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="controllers" className="space-y-2">
        {controllers.map((controller) => (
          <ChemController key={controller.id} data={controller} />
        ))}
      </TabsContent>
      <TabsContent value="chlorinators" className="space-y-2">
        {chlorinators.map((chlorinator) => (
          <ChlorinatorCard key={chlorinator.id} data={chlorinator} />
        ))}
      </TabsContent>
    </Tabs>
  );
}
