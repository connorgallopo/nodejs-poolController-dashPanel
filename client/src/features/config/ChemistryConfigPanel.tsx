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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { fetchChlorinatorOptions, putChlorinatorConfig, deleteChlorinatorConfig } from '@/lib/api';
import { toast } from 'sonner';

// Top-level chemistry config panel. The legacy scripts/config/chemistry.js
// is a 127KB monolith with 12 jQuery widgets covering chlorinators,
// IntelliChem/REM controllers, chem dosers, calibration, and tank/dosing
// options. To ship something useful incrementally we split it into shadcn
// sub-tabs: chlorinator first (most-trafficked), the others land as
// placeholders that progressively gain real forms in follow-up work.

interface EnumItem {
  val?: number;
  id?: number;
  name?: string;
  desc?: string;
}

// ---- Chlorinator sub-tab ---------------------------------------------------

const ChlorinatorSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  body: z.number(),
  poolSetpoint: z.number().min(0).max(100),
  spaSetpoint: z.number().min(0).max(100),
  superChlorHours: z.number().min(0).max(96),
  saltTarget: z.number().min(1500).max(5000),
});

type ChlorinatorFormValues = z.infer<typeof ChlorinatorSchema>;

interface ChlorinatorRecord {
  id: number;
  name?: string;
  body?: number;
  poolSetpoint?: number;
  spaSetpoint?: number;
  superChlorHours?: number;
  saltTarget?: number;
  master?: number;
  model?: number;
}

interface ChlorinatorOptions {
  chlorinators?: ChlorinatorRecord[];
  bodies?: EnumItem[];
  models?: EnumItem[];
}

interface ChlorinatorEditorProps {
  chlorinator: ChlorinatorRecord;
  bodies: EnumItem[];
}

function ChlorinatorEditor({ chlorinator, bodies }: ChlorinatorEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<ChlorinatorFormValues>({
    resolver: zodResolver(ChlorinatorSchema),
    values: {
      id: chlorinator.id,
      name: chlorinator.name ?? '',
      body: chlorinator.body ?? bodies[0]?.val ?? 0,
      poolSetpoint: chlorinator.poolSetpoint ?? 50,
      spaSetpoint: chlorinator.spaSetpoint ?? 10,
      superChlorHours: chlorinator.superChlorHours ?? 8,
      saltTarget: chlorinator.saltTarget ?? 3400,
    },
  });
  const save = useMutation({
    mutationFn: async (values: ChlorinatorFormValues) => {
      // Preserve master/model on save — we don't expose those in the React
      // form yet but the server expects them on PUT.
      await putChlorinatorConfig({
        ...values,
        master: chlorinator.master,
        model: chlorinator.model,
      });
    },
    onSuccess: () => {
      toast.success('Chlorinator saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'chlorinators'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteChlorinatorConfig({ id: chlorinator.id });
    },
    onSuccess: () => {
      toast.success('Chlorinator deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'chlorinators'] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          void form.handleSubmit((v) => save.mutate(v))(e);
        }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              {chlorinator.name ??
                (chlorinator.id < 0 ? 'New Chlorinator' : `Chlorinator ${chlorinator.id}`)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} maxLength={16} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Body</FormLabel>
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {bodies.map((b) => (
                          <SelectItem key={b.val} value={String(b.val)}>
                            {b.desc ?? b.name ?? String(b.val)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="poolSetpoint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pool Setpoint (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="spaSetpoint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Spa Setpoint (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="superChlorHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Super Chlor (hours)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={96}
                        step={1}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="saltTarget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salt Target (ppm)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1500}
                        max={5000}
                        step={10}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-end gap-2">
              {chlorinator.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${chlorinator.name ?? 'chlorinator'}?`))
                      remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Chlorinator'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

function ChlorinatorPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'chlorinators'],
    queryFn: fetchChlorinatorOptions,
  });
  const opts = data as ChlorinatorOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const chlorinators = opts.chlorinators ?? [];
  const bodies = opts.bodies ?? [];

  return (
    <div className="space-y-3">
      {chlorinators.length === 0 ? (
        <p className="text-muted-foreground text-sm">No chlorinators configured.</p>
      ) : (
        chlorinators.map((c) => <ChlorinatorEditor key={c.id} chlorinator={c} bodies={bodies} />)
      )}
    </div>
  );
}

// ---- Placeholder sub-tabs --------------------------------------------------
// IntelliChem/REM and chem doser configuration are richer than chlorinators
// (pH/ORP setpoints, dose tolerances, tank alarms, calibration). Stubbing
// these out as M5b.1 keeps this commit reviewable; the data fetchers in
// api.ts are already wired so follow-up work can replace the placeholders
// without touching surrounding plumbing.

function ChemControllerPanelPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Chem Controllers</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          IntelliChem and REM controller editors are not yet ported to the React UI. Use the legacy
          configuration page for pH/ORP setpoints, tank alarms, and calibration until this panel
          ships.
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
          Chem doser configuration (pump assignments, dose priority, calibration) is not yet ported
          to the React UI. Use the legacy configuration page for now.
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
        <ChlorinatorPanel />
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
