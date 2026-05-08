import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { fetchPumpOptions, putPump, deletePump } from '@/lib/api';
import { toast } from 'sonner';

// scripts/config/pumps.js is the legacy source of truth (508 lines of
// jQuery widgets). Pumps come in multiple flavors — VS (variable-speed),
// VSF (variable-speed/flow), VF (flow-only), dual-speed, single-speed,
// plus relay-only and dose pump variants — each with a distinct schema
// driven by `pumpType` metadata (hasAddress, hasBody, maxCircuits,
// maxRelays, min/max speed/flow). M5b.4 closes M5b by shipping a real
// form for variable-speed pumps with circuit→RPM mapping and a
// schema-aware shell for the rest. Less common types still expose the
// shared header (name, type, body, address) and link out to the legacy
// page for the type-specific bits.

interface EnumItem {
  val?: number;
  id?: number;
  name?: string;
  desc?: string;
}

interface PumpTypeMeta {
  val: number;
  name: string;
  desc: string;
  hasAddress?: boolean;
  hasBody?: boolean;
  maxCircuits?: number;
  maxRelays?: number;
  minSpeed?: number;
  maxSpeed?: number;
  minFlow?: number;
  maxFlow?: number;
  maxPrimingTime?: number;
  addresses?: number[];
  equipmentMaster?: number;
}

interface PumpCircuit {
  circuit?: number;
  speed?: number;
  flow?: number;
  units?: number | { val?: number; name?: string };
  relay?: number;
}

interface PumpRecord {
  id: number;
  name?: string;
  type?: number | { val?: number; name?: string };
  body?: number;
  address?: number;
  portId?: number;
  model?: number;
  master?: number;
  circuits?: PumpCircuit[];
  minSpeed?: number;
  maxSpeed?: number;
  minFlow?: number;
  maxFlow?: number;
  primingTime?: number;
  primingSpeed?: number;
}

interface PumpOptions {
  pumps?: PumpRecord[];
  pumpTypes?: PumpTypeMeta[];
  pumpUnits?: EnumItem[];
  bodies?: EnumItem[];
  circuits?: Array<{ id: number; name?: string }>;
  rs485ports?: Array<{ portId?: number; name?: string }>;
  maxPumps?: number;
}

function readType(raw: PumpRecord['type']): number {
  if (typeof raw === 'number') return raw;
  return raw?.val ?? 0;
}

function readUnits(raw: PumpCircuit['units']): number {
  if (typeof raw === 'number') return raw;
  return raw?.val ?? 0;
}

function isVariableSpeedType(meta: PumpTypeMeta | undefined): boolean {
  // VS / VSF have minSpeed and maxCircuits — that's the legacy gate for
  // the circuit/RPM table the React form fully implements.
  if (!meta) return false;
  if (typeof meta.minSpeed !== 'number') return false;
  if (!meta.maxCircuits || meta.maxCircuits <= 0) return false;
  return true;
}

// ---- Variable-speed pump editor -------------------------------------------

const VsPumpSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  type: z.number(),
  body: z.number().optional(),
  address: z.number().optional(),
  model: z.number().optional(),
  minSpeed: z.number().min(0),
  maxSpeed: z.number().min(0),
  primingTime: z.number().min(0).optional(),
  primingSpeed: z.number().min(0).optional(),
  circuits: z
    .array(
      z.object({
        circuit: z.number().min(1, 'Pick a circuit'),
        speed: z.number().min(0),
        units: z.number().optional(),
      }),
    )
    .max(8, 'At most 8 circuits per pump'),
});

type VsPumpFormValues = z.infer<typeof VsPumpSchema>;

interface VsPumpEditorProps {
  pump: PumpRecord;
  type: PumpTypeMeta;
  options: PumpOptions;
}

function VsPumpEditor({ pump, type, options }: VsPumpEditorProps) {
  const queryClient = useQueryClient();
  const rpmUnits = options.pumpUnits?.find((u) => u.name === 'rpm');
  const rpmVal = rpmUnits?.val ?? 0;

  const minSpeed = type.minSpeed ?? 450;
  const maxSpeed = type.maxSpeed ?? 3450;

  const form = useForm<VsPumpFormValues>({
    resolver: zodResolver(VsPumpSchema),
    values: {
      id: pump.id,
      name: pump.name ?? '',
      type: readType(pump.type),
      body: pump.body,
      address: pump.address ?? type.addresses?.[0],
      model: pump.model,
      minSpeed: pump.minSpeed ?? minSpeed,
      maxSpeed: pump.maxSpeed ?? maxSpeed,
      primingTime: pump.primingTime ?? 0,
      primingSpeed: pump.primingSpeed ?? minSpeed,
      circuits: (pump.circuits ?? []).slice(0, 8).map((c) => ({
        circuit: c.circuit ?? options.circuits?.[0]?.id ?? 0,
        speed: c.speed ?? maxSpeed,
        units: readUnits(c.units) || rpmVal,
      })),
    },
  });
  const members = useFieldArray({ control: form.control, name: 'circuits' });

  const save = useMutation({
    mutationFn: async (values: VsPumpFormValues) => {
      // The legacy widget includes `master` (equipmentMaster) on the
      // outbound payload when the pump type carries one — preserve that
      // since some njsPC builds key off it for nixie/intellicenter
      // routing. See scripts/config/pumps.js:457.
      const out: Record<string, unknown> = { ...values };
      if (typeof type.equipmentMaster === 'number') out.master = type.equipmentMaster;
      await putPump(out);
    },
    onSuccess: () => {
      toast.success('Pump saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'pumps'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deletePump({ id: pump.id });
    },
    onSuccess: () => {
      toast.success('Pump deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'pumps'] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  const circuits = options.circuits ?? [];
  const bodies = options.bodies ?? [];
  const addressOpts =
    type.addresses?.map((addr) => ({
      val: addr,
      desc: `${addr} (0x${addr.toString(16).toUpperCase()})`,
    })) ?? [];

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
              {pump.name ?? (pump.id <= 0 ? 'New Pump' : `Pump ${pump.id}`)}
              <span className="text-muted-foreground ml-2 text-xs font-normal">{type.desc}</span>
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
              {type.hasBody ? (
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Body</FormLabel>
                      <Select
                        value={field.value !== undefined ? String(field.value) : ''}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pick body" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {bodies.map((b) => (
                            <SelectItem
                              key={b.val ?? b.id ?? b.name}
                              value={String(b.val ?? b.id ?? 0)}
                            >
                              {b.desc ?? b.name ?? String(b.val ?? b.id ?? 0)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}
            </div>
            {type.hasAddress && addressOpts.length > 0 ? (
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <Select
                      value={field.value !== undefined ? String(field.value) : ''}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pick address" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {addressOpts.map((a) => (
                          <SelectItem key={a.val} value={String(a.val)}>
                            {a.desc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="minSpeed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Speed (rpm)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={minSpeed}
                        max={maxSpeed}
                        step={10}
                        value={field.value ?? minSpeed}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxSpeed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Speed (rpm)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={minSpeed}
                        max={maxSpeed}
                        step={10}
                        value={field.value ?? maxSpeed}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {typeof type.maxPrimingTime === 'number' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="primingTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priming Time (min)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={type.maxPrimingTime}
                          step={1}
                          value={field.value ?? 0}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="primingSpeed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priming Speed (rpm)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={minSpeed}
                          max={maxSpeed}
                          step={10}
                          value={field.value ?? minSpeed}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Pump Circuits ({members.fields.length}/{type.maxCircuits ?? 8})
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={members.fields.length >= (type.maxCircuits ?? 8)}
                  onClick={() =>
                    members.append({
                      circuit: circuits[0]?.id ?? 0,
                      speed: maxSpeed,
                      units: rpmVal,
                    })
                  }
                >
                  Add Circuit
                </Button>
              </div>
              {members.fields.length === 0 ? (
                <p className="text-muted-foreground text-xs">
                  No circuits assigned. Add one to drive the pump from a circuit.
                </p>
              ) : (
                members.fields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[2fr_1fr_auto]"
                  >
                    <FormField
                      control={form.control}
                      name={`circuits.${idx}.circuit` as const}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Circuit</FormLabel>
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
                    <FormField
                      control={form.control}
                      name={`circuits.${idx}.speed` as const}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Speed (rpm)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={minSpeed}
                              max={maxSpeed}
                              step={10}
                              value={f.value ?? maxSpeed}
                              onChange={(e) => f.onChange(Number(e.target.value))}
                            />
                          </FormControl>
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
            </div>
            <div className="flex justify-end gap-2">
              {pump.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${pump.name ?? 'pump'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Pump'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

// ---- Stub editor for non-VS pump types ------------------------------------

interface StubEditorProps {
  pump: PumpRecord;
  type: PumpTypeMeta;
  options: PumpOptions;
}

const StubPumpSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  type: z.number(),
  body: z.number().optional(),
  address: z.number().optional(),
});

type StubPumpFormValues = z.infer<typeof StubPumpSchema>;

function StubPumpEditor({ pump, type, options }: StubEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<StubPumpFormValues>({
    resolver: zodResolver(StubPumpSchema),
    values: {
      id: pump.id,
      name: pump.name ?? '',
      type: readType(pump.type),
      body: pump.body,
      address: pump.address ?? type.addresses?.[0],
    },
  });
  const save = useMutation({
    mutationFn: async (values: StubPumpFormValues) => {
      // Round-trip the original record so we don't blow away type-specific
      // fields the React shell doesn't surface yet (RPM tables, relays, etc).
      const out: Record<string, unknown> = { ...pump, ...values };
      if (typeof type.equipmentMaster === 'number') out.master = type.equipmentMaster;
      await putPump(out);
    },
    onSuccess: () => {
      toast.success('Pump saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'pumps'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deletePump({ id: pump.id });
    },
    onSuccess: () => {
      toast.success('Pump deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'pumps'] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  const bodies = options.bodies ?? [];
  const addressOpts =
    type.addresses?.map((addr) => ({
      val: addr,
      desc: `${addr} (0x${addr.toString(16).toUpperCase()})`,
    })) ?? [];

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
              {pump.name ?? (pump.id <= 0 ? 'New Pump' : `Pump ${pump.id}`)}
              <span className="text-muted-foreground ml-2 text-xs font-normal">{type.desc}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Alert>
              <AlertDescription>
                {type.desc} pumps need their full schema (
                {type.maxRelays ? 'relay routing' : 'RPM/flow table'}) edited on the legacy /config
                page. Name, body, and address can still be saved here.
              </AlertDescription>
            </Alert>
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
              {type.hasBody ? (
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Body</FormLabel>
                      <Select
                        value={field.value !== undefined ? String(field.value) : ''}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pick body" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {bodies.map((b) => (
                            <SelectItem
                              key={b.val ?? b.id ?? b.name}
                              value={String(b.val ?? b.id ?? 0)}
                            >
                              {b.desc ?? b.name ?? String(b.val ?? b.id ?? 0)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}
            </div>
            {type.hasAddress && addressOpts.length > 0 ? (
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <Select
                      value={field.value !== undefined ? String(field.value) : ''}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pick address" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {addressOpts.map((a) => (
                          <SelectItem key={a.val} value={String(a.val)}>
                            {a.desc}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            <div className="flex justify-end gap-2">
              {pump.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${pump.name ?? 'pump'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Pump'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

// ---- Panel ----------------------------------------------------------------

interface PumpListItemProps {
  pump: PumpRecord;
  options: PumpOptions;
  selected: boolean;
  onSelect: () => void;
}

function PumpListItem({ pump, options, selected, onSelect }: PumpListItemProps) {
  const types = options.pumpTypes ?? [];
  const meta = types.find((t) => t.val === readType(pump.type));
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${
        selected
          ? 'border-primary bg-accent text-accent-foreground'
          : 'hover:bg-accent/50 border-transparent'
      }`}
    >
      <div className="font-medium">{pump.name ?? `Pump ${pump.id}`}</div>
      <div className="text-muted-foreground text-xs">{meta?.desc ?? 'Unknown type'}</div>
    </button>
  );
}

export function PumpsConfigPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'pumps'],
    queryFn: fetchPumpOptions,
  });
  const opts = data as PumpOptions | undefined;
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const pumps = (opts.pumps ?? []).slice().sort((a, b) => a.id - b.id);
  const types = opts.pumpTypes ?? [];

  // Default to the first pump on first render. We can't do this in
  // useState's initializer because data isn't available yet.
  const activeId = selectedId ?? pumps[0]?.id ?? null;
  const active = pumps.find((p) => p.id === activeId) ?? null;
  const activeType = active ? types.find((t) => t.val === readType(active.type)) : undefined;

  if (pumps.length === 0) {
    return <p className="text-muted-foreground text-sm">No pumps configured.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[16rem_1fr]">
      <div className="space-y-1">
        {pumps.map((p) => (
          <PumpListItem
            key={p.id}
            pump={p}
            options={opts}
            selected={p.id === activeId}
            onSelect={() => setSelectedId(p.id)}
          />
        ))}
      </div>
      <div>
        {active && activeType ? (
          isVariableSpeedType(activeType) ? (
            <VsPumpEditor key={active.id} pump={active} type={activeType} options={opts} />
          ) : (
            <StubPumpEditor key={active.id} pump={active} type={activeType} options={opts} />
          )
        ) : null}
      </div>
    </div>
  );
}
