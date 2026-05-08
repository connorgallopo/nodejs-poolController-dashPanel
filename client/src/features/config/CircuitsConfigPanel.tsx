import { useFieldArray, useForm } from 'react-hook-form';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  fetchCircuitOptions,
  putCircuit,
  deleteCircuit,
  fetchCircuitGroupOptions,
  putCircuitGroup,
  deleteCircuitGroup,
} from '@/lib/api';
import { toast } from 'sonner';

// scripts/config/circuits.js is the legacy source of truth. It mounts five
// independent jQuery widgets (circuits, features, circuit groups, light
// groups, custom names). M5b.3 ports the two highest-traffic ones —
// individual aux circuits and circuit groups — into shadcn forms so users
// can rename, retype, and adjust egg timer / freeze protect without
// dropping into the legacy page. Features, light groups, and custom names
// remain on the jQuery UI for a follow-up milestone.

interface EnumItem {
  val?: number;
  id?: number;
  name?: string;
  desc?: string;
}

// ---- Circuits sub-tab ------------------------------------------------------

const CircuitSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  type: z.number(),
  freeze: z.boolean().optional(),
  showInFeatures: z.boolean().optional(),
  dontStop: z.boolean().optional(),
  eggTimer: z
    .number()
    .min(0)
    .max(24 * 60 + 59),
});

type CircuitFormValues = z.infer<typeof CircuitSchema>;

interface CircuitRecord {
  id: number;
  name?: string;
  type?: number | { val?: number };
  freeze?: boolean;
  showInFeatures?: boolean;
  dontStop?: boolean;
  eggTimer?: number;
  master?: number;
}

interface CircuitOptions {
  circuits?: CircuitRecord[];
  functions?: EnumItem[];
}

function readType(raw: CircuitRecord['type']): number {
  if (typeof raw === 'number') return raw;
  return raw?.val ?? 0;
}

interface CircuitEditorProps {
  circuit: CircuitRecord;
  functions: EnumItem[];
}

function CircuitEditor({ circuit, functions }: CircuitEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<CircuitFormValues>({
    resolver: zodResolver(CircuitSchema),
    values: {
      id: circuit.id,
      name: circuit.name ?? '',
      type: readType(circuit.type),
      freeze: circuit.freeze ?? false,
      showInFeatures: circuit.showInFeatures ?? false,
      dontStop: circuit.dontStop ?? false,
      eggTimer: circuit.eggTimer ?? 720,
    },
  });
  const save = useMutation({
    mutationFn: async (values: CircuitFormValues) => {
      await putCircuit(values);
    },
    onSuccess: () => {
      toast.success('Circuit saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'circuits'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteCircuit({ id: circuit.id });
    },
    onSuccess: () => {
      toast.success('Circuit deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'circuits'] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  // Pool (id 6) and Spa (id 1) are placed by the controller and cannot be
  // deleted. Type changes are also disabled for them — see legacy
  // scripts/config/circuits.js where the type pickList is .disabled() and
  // the delete button is hidden.
  const isProtected = circuit.id === 1 || circuit.id === 6;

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
              {circuit.name ?? (circuit.id < 0 ? 'New Circuit' : `Circuit ${circuit.id}`)}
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
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Function</FormLabel>
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                      disabled={isProtected}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pick function" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {functions.map((f) => (
                          <SelectItem
                            key={f.val ?? f.id ?? f.name}
                            value={String(f.val ?? f.id ?? 0)}
                          >
                            {f.desc ?? f.name ?? String(f.val ?? f.id ?? 0)}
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
                name="eggTimer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Egg Timer (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={24 * 60 + 59}
                        step={1}
                        value={field.value ?? 0}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        disabled={form.watch('dontStop') === true}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-col justify-end gap-2">
                <FormField
                  control={form.control}
                  name="dontStop"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                      </FormControl>
                      <FormLabel>Don&apos;t Stop</FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="freeze"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                      </FormControl>
                      <FormLabel>Freeze Protection</FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="showInFeatures"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                      </FormControl>
                      <FormLabel>Show as Feature</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              {circuit.id > 0 && !isProtected ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${circuit.name ?? 'circuit'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Circuit'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

function CircuitsPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'circuits'],
    queryFn: fetchCircuitOptions,
  });
  const opts = data as CircuitOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const circuits = (opts.circuits ?? []).slice().sort((a, b) => a.id - b.id);
  const functions = opts.functions ?? [];

  return (
    <div className="space-y-3">
      {circuits.length === 0 ? (
        <p className="text-muted-foreground text-sm">No circuits configured.</p>
      ) : (
        circuits.map((c) => <CircuitEditor key={c.id} circuit={c} functions={functions} />)
      )}
    </div>
  );
}

// ---- Circuit Groups sub-tab ------------------------------------------------

const CircuitGroupSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  eggTimer: z
    .number()
    .min(0)
    .max(24 * 60 + 59),
  showInFeatures: z.boolean().optional(),
  circuits: z
    .array(
      z.object({
        circuit: z.number().min(1, 'Pick a circuit'),
        desiredState: z.number().optional(),
      }),
    )
    .min(1, 'Group needs at least one circuit'),
});

type CircuitGroupFormValues = z.infer<typeof CircuitGroupSchema>;

interface GroupCircuitMember {
  circuit?: number;
  desiredState?: number | { val?: number };
}

interface CircuitGroupRecord {
  id: number;
  name?: string;
  eggTimer?: number;
  showInFeatures?: boolean;
  circuits?: GroupCircuitMember[];
  type?: number;
}

interface CircuitGroupOptions {
  circuitGroups?: CircuitGroupRecord[];
  circuits?: Array<{ id: number; name?: string }>;
  circuitStates?: EnumItem[];
}

function readDesiredState(raw: GroupCircuitMember['desiredState']): number {
  if (typeof raw === 'number') return raw;
  return raw?.val ?? 1;
}

interface CircuitGroupEditorProps {
  group: CircuitGroupRecord;
  circuits: Array<{ id: number; name?: string }>;
  circuitStates: EnumItem[];
}

function CircuitGroupEditor({ group, circuits, circuitStates }: CircuitGroupEditorProps) {
  const queryClient = useQueryClient();
  const defaultDesired = circuitStates.find((s) => s.name === 'on')?.val ?? 1;
  const form = useForm<CircuitGroupFormValues>({
    resolver: zodResolver(CircuitGroupSchema),
    values: {
      id: group.id,
      name: group.name ?? '',
      eggTimer: group.eggTimer ?? 720,
      showInFeatures: group.showInFeatures ?? true,
      circuits: (group.circuits ?? []).map((m) => ({
        circuit: m.circuit ?? circuits[0]?.id ?? 0,
        desiredState: readDesiredState(m.desiredState),
      })),
    },
  });
  const members = useFieldArray({ control: form.control, name: 'circuits' });
  const save = useMutation({
    mutationFn: async (values: CircuitGroupFormValues) => {
      // Legacy widget always sets type=2 for circuit groups; preserve that
      // since the server distinguishes circuit groups from light groups by
      // type. New groups (id<=0) need it; existing rows already carry one.
      await putCircuitGroup({ ...values, type: group.type ?? 2 });
    },
    onSuccess: () => {
      toast.success('Group saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'circuitGroups'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteCircuitGroup({ id: group.id });
    },
    onSuccess: () => {
      toast.success('Group deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'circuitGroups'] });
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
              {group.name ?? (group.id <= 0 ? 'New Group' : `Group ${group.id}`)}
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
                name="eggTimer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Egg Timer (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={24 * 60 + 59}
                        step={1}
                        value={field.value ?? 0}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="showInFeatures"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                  </FormControl>
                  <FormLabel>Show as Feature</FormLabel>
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Group Circuits</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    members.append({
                      circuit: circuits[0]?.id ?? 0,
                      desiredState: defaultDesired,
                    })
                  }
                >
                  Add Circuit
                </Button>
              </div>
              {members.fields.length === 0 ? (
                <p className="text-muted-foreground text-xs">
                  No circuits in this group. Add one above.
                </p>
              ) : (
                members.fields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto]"
                  >
                    <FormField
                      control={form.control}
                      name={`circuits.${idx}.circuit` as const}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Circuit {idx + 1}</FormLabel>
                          <Select
                            value={String(f.value ?? 0)}
                            onValueChange={(v) => f.onChange(Number(v))}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Pick circuit" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {circuits.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                  {c.name ?? `Circuit ${c.id}`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => members.remove(idx)}
                    >
                      Remove
                    </Button>
                  </div>
                ))
              )}
              {form.formState.errors.circuits?.root?.message ? (
                <p className="text-destructive text-xs">
                  {form.formState.errors.circuits.root.message}
                </p>
              ) : null}
            </div>
            <div className="flex justify-end gap-2">
              {group.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${group.name ?? 'group'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Group'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

function CircuitGroupsPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'circuitGroups'],
    queryFn: fetchCircuitGroupOptions,
  });
  const opts = data as CircuitGroupOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const groups = (opts.circuitGroups ?? []).slice().sort((a, b) => a.id - b.id);
  const circuits = opts.circuits ?? [];
  const circuitStates = opts.circuitStates ?? [];

  return (
    <div className="space-y-3">
      {groups.length === 0 ? (
        <p className="text-muted-foreground text-sm">No circuit groups configured.</p>
      ) : (
        groups.map((g) => (
          <CircuitGroupEditor
            key={g.id}
            group={g}
            circuits={circuits}
            circuitStates={circuitStates}
          />
        ))
      )}
    </div>
  );
}

export function CircuitsConfigPanel() {
  return (
    <Tabs defaultValue="circuits" className="w-full">
      <TabsList className="flex w-full flex-wrap">
        <TabsTrigger value="circuits">Circuits</TabsTrigger>
        <TabsTrigger value="groups">Circuit Groups</TabsTrigger>
      </TabsList>
      <TabsContent value="circuits" className="space-y-4 pt-2">
        <CircuitsPanel />
      </TabsContent>
      <TabsContent value="groups" className="space-y-4 pt-2">
        <CircuitGroupsPanel />
      </TabsContent>
    </Tabs>
  );
}
