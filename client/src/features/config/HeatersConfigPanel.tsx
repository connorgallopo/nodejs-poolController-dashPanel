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
import { fetchHeaterOptions, putHeaterConfig, deleteHeaterConfig } from '@/lib/api';
import { toast } from 'sonner';

const HeaterSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  type: z.number(),
  body: z.number(),
});

type HeaterFormValues = z.infer<typeof HeaterSchema>;

interface EnumItem {
  val: number;
  name?: string;
  desc?: string;
}

interface HeaterOptions {
  heaters?: Array<{ id: number; name?: string; type?: number; body?: number }>;
  heaterTypes?: EnumItem[];
  bodies?: EnumItem[];
}

interface HeaterEditorProps {
  heater: { id: number; name?: string; type?: number; body?: number };
  heaterTypes: EnumItem[];
  bodies: EnumItem[];
}

function HeaterEditor({ heater, heaterTypes, bodies }: HeaterEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<HeaterFormValues>({
    resolver: zodResolver(HeaterSchema),
    values: {
      id: heater.id,
      name: heater.name ?? '',
      type: heater.type ?? heaterTypes[0]?.val ?? 0,
      body: heater.body ?? bodies[0]?.val ?? 0,
    },
  });
  const save = useMutation({
    mutationFn: async (values: HeaterFormValues) => {
      await putHeaterConfig(values);
    },
    onSuccess: () => {
      toast.success('Heater saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'heaters'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteHeaterConfig({ id: heater.id });
    },
    onSuccess: () => {
      toast.success('Heater deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'heaters'] });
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
              {heater.name ?? (heater.id < 0 ? 'New Heater' : `Heater ${heater.id}`)}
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
                    <FormLabel>Type</FormLabel>
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                      disabled={heater.id > 0}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {heaterTypes.map((t) => (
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
            <div className="flex justify-end gap-2">
              {heater.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete ${heater.name ?? 'heater'}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Heater'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

export function HeatersConfigPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'heaters'],
    queryFn: fetchHeaterOptions,
  });
  const opts = data as HeaterOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const heaters = opts.heaters ?? [];
  const heaterTypes = opts.heaterTypes ?? [];
  const bodies = opts.bodies ?? [];

  return (
    <div className="space-y-3">
      {heaters.length === 0 ? (
        <p className="text-muted-foreground text-sm">No heaters configured.</p>
      ) : (
        heaters.map((h) => (
          <HeaterEditor key={h.id} heater={h} heaterTypes={heaterTypes} bodies={bodies} />
        ))
      )}
    </div>
  );
}
