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
import { Checkbox } from '@/components/ui/checkbox';
import { fetchBodyOptions, putBodyConfig } from '@/lib/api';
import { toast } from 'sonner';

const BodySchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Name is required').max(16),
  capacity: z.number().min(0).max(500_000),
  showInDashboard: z.boolean().optional(),
  manualHeat: z.boolean().optional(),
});

type BodyFormValues = z.infer<typeof BodySchema>;

interface BodyOptions {
  bodies?: Array<{
    id: number;
    name?: string;
    capacity?: number;
    showInDashboard?: boolean;
    manualHeat?: boolean;
  }>;
}

interface BodyEditorProps {
  body: {
    id: number;
    name?: string;
    capacity?: number;
    showInDashboard?: boolean;
    manualHeat?: boolean;
  };
}

function BodyEditor({ body }: BodyEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<BodyFormValues>({
    resolver: zodResolver(BodySchema),
    values: {
      id: body.id,
      name: body.name ?? '',
      capacity: body.capacity ?? 0,
      showInDashboard: body.showInDashboard ?? true,
      manualHeat: body.manualHeat ?? false,
    },
  });
  const mutation = useMutation({
    mutationFn: async (values: BodyFormValues) => {
      await putBodyConfig(values);
    },
    onSuccess: () => {
      toast.success('Body saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'bodies'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          void form.handleSubmit((v) => mutation.mutate(v))(e);
        }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{body.name ?? `Body ${body.id}`}</CardTitle>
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
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity (gallons)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={500_000}
                        step={1000}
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
              name="showInDashboard"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                  </FormControl>
                  <FormLabel>Show in Dashboard</FormLabel>
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Saving…' : 'Save Body'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

export function BodiesConfigPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'bodies'],
    queryFn: fetchBodyOptions,
  });
  const opts = data as BodyOptions | undefined;

  if (isLoading || !opts?.bodies) {
    return <Skeleton className="h-48 w-full" />;
  }

  return (
    <div className="space-y-3">
      {opts.bodies.map((b) => (
        <BodyEditor key={b.id} body={b} />
      ))}
    </div>
  );
}
