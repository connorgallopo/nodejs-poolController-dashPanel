import { AppHeader } from '@/features/header/AppHeader';
import { BodiesPanel } from '@/features/bodies/BodiesPanel';
import { CircuitsPanel } from '@/features/circuits/CircuitsPanel';
import { LightsPanel } from '@/features/lights/LightsPanel';
import { ChemistryPanel } from '@/features/chemistry/ChemistryPanel';
import { PumpsPanel } from '@/features/pumps/PumpsPanel';
import { SchedulesPanel } from '@/features/schedules/SchedulesPanel';
import { ValvesPanel } from '@/features/valves/ValvesPanel';
import { SystemDelaysPanel } from '@/features/system/SystemDelaysPanel';

// Top-level dashboard layout. Three columns on large screens collapse to a
// single column on mobile. Each *Panel handles its own data fetching and
// loading state so this file stays a pure layout component.
export function DashboardRoute() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <AppHeader />
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3">
        <div className="space-y-4">
          <BodiesPanel />
          <CircuitsPanel />
          <LightsPanel />
        </div>
        <div className="space-y-4">
          <ChemistryPanel />
          <PumpsPanel />
        </div>
        <div className="space-y-4">
          <SchedulesPanel />
          <ValvesPanel />
          <SystemDelaysPanel />
        </div>
      </div>
    </div>
  );
}
