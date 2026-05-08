import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { fetchControllerTypeOptions, putControllerType } from '@/lib/api';
import { toast } from 'sonner';

// Top-level controller hardware config panel. Legacy source is a 1.3KLOC
// jQuery monolith (scripts/config/controller.js) covering Panel/Model
// selection, RS485 ports, REM/IF interfaces, ScreenLogic, virtual equipment,
// and the Anslq25 mock controller. To keep this commit reviewable the
// React port wires the most-trafficked editor (Controller Type) as a real
// form and lands the rest as placeholder sub-tabs that already have data
// fetchers in api.ts so follow-up work can replace them in isolation.

interface EnumItem {
  val?: number | string;
  id?: number;
  name?: string;
  desc?: string;
}

interface ControllerModel extends EnumItem {
  val: number;
  bodies?: number;
  shared?: boolean;
  dual?: boolean;
}

interface ControllerType {
  type: string;
  name?: string;
  desc?: string;
  canChange?: boolean;
  models: ControllerModel[];
  expansionModules?: EnumItem[];
}

interface ExpansionModule {
  id: number;
  type: number | string;
}

interface ControllerTypeOptions {
  controllerType: string;
  controllerTypes: ControllerType[];
  equipment: {
    modules: Array<{ type: number }>;
    expansions?: ExpansionModule[];
  };
}

// ---- Controller Type sub-tab ----------------------------------------------

const ControllerTypeSchema = z.object({
  controllerType: z.string(),
  model: z.number(),
});

type ControllerTypeFormValues = z.infer<typeof ControllerTypeSchema>;

function modelNarrative(model: ControllerModel | undefined): string {
  if (!model) return '';
  const body = model.shared || model.dual ? 'dual' : model.bodies === 0 ? 'zero' : 'single';
  const lead = `The ${model.desc ?? model.name ?? 'selected'} controller is a ${body} body controller.`;
  switch (body) {
    case 'zero':
      return `${lead} Zero body controllers provide no control over body features or filters; heaters, water temperature, and chemistry controllers are not defined for this type.`;
    case 'single':
      return `${lead} Single body controllers control a single body of water — for instance a stand-alone pool or spa.`;
    case 'dual':
      return model.shared
        ? `${lead} Two bodies of water in shared mode (pool/spa, pool/pool, or spa/spa) sharing a single filtration loop with intake/return valves redirecting flow.`
        : `${lead} Two bodies are controlled separately, each with its own filtration system and pumps.`;
    default:
      return lead;
  }
}

function ControllerTypePanel() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'controllerType'],
    queryFn: fetchControllerTypeOptions,
  });
  const opts = data as ControllerTypeOptions | undefined;

  const activeType = opts?.controllerTypes.find((t) => t.type === opts.controllerType);
  const activeModelVal = opts?.equipment.modules?.[0]?.type;

  const formValues: ControllerTypeFormValues | undefined = opts
    ? {
        controllerType: opts.controllerType,
        model: activeModelVal ?? activeType?.models[0]?.val ?? 0,
      }
    : undefined;
  const form = useForm<ControllerTypeFormValues>({
    resolver: zodResolver(ControllerTypeSchema),
    ...(formValues ? { values: formValues } : {}),
  });

  const save = useMutation({
    mutationFn: async (values: ControllerTypeFormValues) => {
      await putControllerType(values);
    },
    onSuccess: () => {
      toast.success('Controller model saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'controllerType'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });

  if (isLoading || !opts || !activeType) {
    return <Skeleton className="h-64 w-full" />;
  }

  // form.watch can return undefined on first paint before `values` are applied;
  // fall back to the canonical model value from the API so the narrative
  // renders immediately instead of flashing empty.
  const watchedModelVal = form.watch('model');
  const selectedModelVal = watchedModelVal ?? activeModelVal ?? activeType.models[0]?.val;
  const selectedModel = activeType.models.find((m) => m.val === selectedModelVal);
  // Legacy logic: model dropdown is only editable when the OCP allows changes
  // (Nixie/virtual). Real OCPs (IntelliCenter etc) report canChange=false and
  // we must keep the field locked to avoid sending impossible writes.
  const canChange = Boolean(activeType.canChange);
  const expansions = opts.equipment.expansions ?? [];
  const showExpansions = activeType.type === 'intellitouch' && expansions.length > 0;
  const showSave = canChange || expansions.length > 0;

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          void form.handleSubmit((v) => save.mutate(v))(e);
        }}
        className="space-y-4"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Panel &amp; Model</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground text-xs">Panel Type</p>
                <p className="text-sm font-medium">{activeType.name ?? activeType.type}</p>
              </div>
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                      disabled={!canChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeType.models.map((m) => (
                          <SelectItem key={m.val} value={String(m.val)}>
                            {m.desc ?? m.name ?? String(m.val)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <p className="text-muted-foreground text-sm">{modelNarrative(selectedModel)}</p>
          </CardContent>
        </Card>
        {showExpansions ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Expansion Modules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {expansions.map((exp) => (
                <div key={exp.id} className="grid grid-cols-1 gap-1">
                  <p className="text-muted-foreground text-xs">Expansion Module {exp.id}</p>
                  <p className="text-sm font-medium">
                    {activeType.expansionModules?.find((m) => m.val === exp.type)?.desc ??
                      String(exp.type)}
                  </p>
                </div>
              ))}
              <p className="text-muted-foreground text-xs">
                Expansion module editing is not yet ported to the React UI; use the legacy
                configuration page to change expansion assignments.
              </p>
            </CardContent>
          </Card>
        ) : null}
        {showSave ? (
          <div className="flex justify-end">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save Model'}
            </Button>
          </div>
        ) : null}
      </form>
    </Form>
  );
}

// ---- Placeholder sub-tabs --------------------------------------------------
// RS485 ports, interfaces, virtual equipment, and the Anslq25 mock controller
// are the remaining controller.js widgets. Each has a working data fetcher
// in api.ts so the placeholder sub-tabs below can be replaced with real
// editors in follow-up commits without touching ControllerConfigPanel itself.

function RS485PanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">RS485 Ports</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          RS485 port configuration (local, network, ScreenLogic, mock) is not yet ported to the
          React UI. Use the legacy configuration page to add or edit ports.
        </p>
      </CardContent>
    </Card>
  );
}

function InterfacesPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Interfaces</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          REM controller and binding interfaces (MQTT, REST, Hass, etc) are not yet ported to the
          React UI. Use the legacy configuration page to add or edit interfaces.
        </p>
      </CardContent>
    </Card>
  );
}

function VirtualEquipmentPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Virtual Equipment</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          Virtual pumps and other njsPC-impersonated downstream devices are not yet ported to the
          React UI. Use the legacy configuration page to manage virtual equipment.
        </p>
      </CardContent>
    </Card>
  );
}

export function ControllerConfigPanel() {
  return (
    <Tabs defaultValue="type" className="w-full">
      <TabsList className="flex w-full flex-wrap">
        <TabsTrigger value="type">Controller Type</TabsTrigger>
        <TabsTrigger value="rs485">RS485</TabsTrigger>
        <TabsTrigger value="interfaces">Interfaces</TabsTrigger>
        <TabsTrigger value="virtual">Virtual Equipment</TabsTrigger>
      </TabsList>
      <TabsContent value="type" className="space-y-4 pt-2">
        <ControllerTypePanel />
      </TabsContent>
      <TabsContent value="rs485" className="space-y-4 pt-2">
        <RS485PanelPlaceholder />
      </TabsContent>
      <TabsContent value="interfaces" className="space-y-4 pt-2">
        <InterfacesPanelPlaceholder />
      </TabsContent>
      <TabsContent value="virtual" className="space-y-4 pt-2">
        <VirtualEquipmentPanelPlaceholder />
      </TabsContent>
    </Tabs>
  );
}
