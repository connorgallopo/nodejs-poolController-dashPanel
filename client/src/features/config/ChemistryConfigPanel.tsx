import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Top-level chemistry config panel. The legacy scripts/config/chemistry.js
// is a 127KB monolith with 12 jQuery widgets covering chlorinators,
// IntelliChem/REM controllers, chem dosers, calibration, and tank/dosing
// options. To ship something useful incrementally we split it into shadcn
// sub-tabs and progressively port each one. This first cut wires up the
// tab strip with placeholders so subsequent commits can drop real forms in
// without touching the surrounding plumbing in ConfigRoute or api.ts.

function ChlorinatorPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Chlorinator</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          Chlorinator configuration (pool/spa setpoints, super chlorination, salt target) is
          not yet ported to the React UI. Use the legacy configuration page until this panel
          ships.
        </p>
      </CardContent>
    </Card>
  );
}

function ChemControllerPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Chem Controllers</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          IntelliChem and REM controller editors are not yet ported to the React UI. Use the
          legacy configuration page for pH/ORP setpoints, tank alarms, and calibration until
          this panel ships.
        </p>
      </CardContent>
    </Card>
  );
}

function ChemDoserPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Chem Dosers</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          Chem doser configuration (pump assignments, dose priority, calibration) is not yet
          ported to the React UI. Use the legacy configuration page for now.
        </p>
      </CardContent>
    </Card>
  );
}

export function ChemistryConfigPanel() {
  return (
    <Tabs defaultValue="chlorinator" className="w-full">
      <TabsList className="flex w-full flex-wrap">
        <TabsTrigger value="chlorinator">Chlorinator</TabsTrigger>
        <TabsTrigger value="controllers">Controllers</TabsTrigger>
        <TabsTrigger value="dosers">Dosers</TabsTrigger>
      </TabsList>
      <TabsContent value="chlorinator" className="space-y-4 pt-2">
        <ChlorinatorPanelPlaceholder />
      </TabsContent>
      <TabsContent value="controllers" className="space-y-4 pt-2">
        <ChemControllerPanelPlaceholder />
      </TabsContent>
      <TabsContent value="dosers" className="space-y-4 pt-2">
        <ChemDoserPanelPlaceholder />
      </TabsContent>
    </Tabs>
  );
}
