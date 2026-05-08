import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GeneralConfigPanel } from '@/features/config/GeneralConfigPanel';
import { BodiesConfigPanel } from '@/features/config/BodiesConfigPanel';
import { HeatersConfigPanel } from '@/features/config/HeatersConfigPanel';
import { ValvesConfigPanel } from '@/features/config/ValvesConfigPanel';
import { SchedulesConfigPanel } from '@/features/config/SchedulesConfigPanel';
import { ChemistryConfigPanel } from '@/features/config/ChemistryConfigPanel';
import { ControllerConfigPanel } from '@/features/config/ControllerConfigPanel';
import { CircuitsConfigPanel } from '@/features/config/CircuitsConfigPanel';
import { PumpsConfigPanel } from '@/features/config/PumpsConfigPanel';

// Configuration sheet body. The trigger lives in <AppHeader>; this component
// just renders the tab strip and the active panel. Each panel owns its own
// data fetching so switching tabs is cheap and we never block on a parent
// query.
export function ConfigRoute() {
  return (
    <Tabs defaultValue="general" className="h-full">
      <TabsList className="flex w-full flex-wrap">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="bodies">Bodies</TabsTrigger>
        <TabsTrigger value="heaters">Heaters</TabsTrigger>
        <TabsTrigger value="valves">Valves</TabsTrigger>
        <TabsTrigger value="schedules">Schedules</TabsTrigger>
        <TabsTrigger value="chemistry">Chemistry</TabsTrigger>
        <TabsTrigger value="controller">Controller</TabsTrigger>
        <TabsTrigger value="circuits">Circuits</TabsTrigger>
        <TabsTrigger value="pumps">Pumps</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="space-y-4 pt-2">
        <GeneralConfigPanel />
      </TabsContent>
      <TabsContent value="bodies" className="space-y-4 pt-2">
        <BodiesConfigPanel />
      </TabsContent>
      <TabsContent value="heaters" className="space-y-4 pt-2">
        <HeatersConfigPanel />
      </TabsContent>
      <TabsContent value="valves" className="space-y-4 pt-2">
        <ValvesConfigPanel />
      </TabsContent>
      <TabsContent value="schedules" className="space-y-4 pt-2">
        <SchedulesConfigPanel />
      </TabsContent>
      <TabsContent value="chemistry" className="space-y-4 pt-2">
        <ChemistryConfigPanel />
      </TabsContent>
      <TabsContent value="controller" className="space-y-4 pt-2">
        <ControllerConfigPanel />
      </TabsContent>
      <TabsContent value="circuits" className="space-y-4 pt-2">
        <CircuitsConfigPanel />
      </TabsContent>
      <TabsContent value="pumps" className="space-y-4 pt-2">
        <PumpsConfigPanel />
      </TabsContent>
    </Tabs>
  );
}
