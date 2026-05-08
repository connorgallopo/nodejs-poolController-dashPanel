import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { fetchValveOptions, putValveConfig, deleteValveConfig } from '@/lib/api';
import { toast } from 'sonner';

const ValveSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  type: z.number(),
  circuit: z.number(),
  isIntake: z.boolean().optional(),
  isReturn: z.boolean().optional(),
});

type ValveFormValues = z.infer<typeof ValveSchema>;

interface EnumItem {
  val?: number;
  id?: number;
  name?: string;
  desc?: string;
}

interface ValveOptions {
  valves?: Array<{
    id: number;
    name?: string;
    type?: number;
    circuit?: number;
    isIntake?: boolean;
    isReturn?: boolean;
  }>;
  valveTypes?: EnumItem[];
  circuits?: EnumItem[];
}

interface ValveEditorProps {
  valve: {
    id: number;
    name?: string;
    type?: number;
    circuit?: number;
    isIntake?: boolean;
    isReturn?: boolean;
  };
  valveTypes: EnumItem[];
  circuits: EnumItem[];
}

function ValveEditor({ valve, valveTypes, circuits }: ValveEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<ValveFormValues>({
    resolver: zodResolver(ValveSchema),
    values: {
      id: valve.id,
      name: valve.name ?? '',
      type: valve.type ?? valveTypes[0]?.val ?? 0,
      circuit: valve.circuit ?? circuits[0]?.id ?? 0,
      isIntake: valve.isIntake ?? false,
      isReturn: valve.isReturn ?? false,
    },
  });
  const save = useMutation({
    mutationFn: async (values: ValveFormValues) => {
      await putValveConfig(values);
    },
    onSuccess: () => {
      toast.success('Valve saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'valves'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteValveConfig({ id: valve.id });
    },
    onSuccess: () => {
      toast.success('Valve deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'valves'] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  const isFixed = valve.isIntake === true || valve.isReturn === true;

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
              {valve.name ?? (valve.id < 0 ? 'New Valve' : `Valve ${valve.id}`)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} maxLength={16} disabled={isFixed} />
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
                    <FormLabel>Type</FormLabel>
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
                        {valveTypes.map((t) => (
                          <SelectItem key={t.val} value={String(t.val)}>
                            {t.desc ?? t.name ?? String(t.val)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isFixed ? (
                <FormField
                  control={form.control}
                  name="circuit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Circuit</FormLabel>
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
                          {circuits.map((c) => (
                            <SelectItem key={c.id ?? c.val} value={String(c.id ?? c.val)}>
                              {c.name ?? String(c.id ?? c.val)}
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
            <div className="flex justify-end gap-2">
              {valve.id > 0 && !isFixed ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${valve.name ?? 'valve'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Valve'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

export function ValvesConfigPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'valves'],
    queryFn: fetchValveOptions,
  });
  const opts = data as ValveOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const valves = opts.valves ?? [];
  const valveTypes = opts.valveTypes ?? [];
  const circuits = opts.circuits ?? [];

  return (
    <div className="space-y-3">
      {valves.length === 0 ? (
        <p className="text-muted-foreground text-sm">No valves configured.</p>
      ) : (
        valves.map((v) => (
          <ValveEditor key={v.id} valve={v} valveTypes={valveTypes} circuits={circuits} />
        ))
      )}
    </div>
  );
}
