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
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { TimeSpinner } from '@/components/ui-extra/time-spinner';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { fetchScheduleOptions, putScheduleConfig, deleteScheduleConfig } from '@/lib/api';
import { toast } from 'sonner';

// Schedules carry days as a bitmask (Sun=1, Mon=2, ..., Sat=64) and start/end
// time as minutes since midnight. The form converts to/from those wire shapes.
const ScheduleSchema = z.object({
  id: z.number(),
  circuit: z.number().min(1, 'Circuit is required'),
  startTime: z.number().min(0).max(1440),
  endTime: z.number().min(0).max(1440),
  scheduleDays: z.number().min(0).max(127),
  scheduleType: z.number().optional(),
});

type ScheduleFormValues = z.infer<typeof ScheduleSchema>;

interface CircuitItem {
  id: number;
  name?: string;
}

interface DayItem {
  val: number;
  name?: string;
  desc?: string;
  bitval?: number;
  dow?: number;
}

interface EnumItem {
  val: number;
  name?: string;
  desc?: string;
}

interface ScheduleRecord {
  id: number;
  circuit?: number;
  startTime?: number;
  endTime?: number;
  scheduleDays?: { val?: number } | number;
  scheduleType?: { val?: number } | number;
  display?: string;
}

interface ScheduleOptions {
  schedules?: ScheduleRecord[];
  circuits?: CircuitItem[];
  scheduleDays?: DayItem[];
  scheduleTypes?: EnumItem[];
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function timeToMinutes(time: string): number {
  const [h = '0', m = '0'] = time.split(':');
  return Number(h) * 60 + Number(m);
}

function bitmaskToDays(bits: number, days: DayItem[]): string[] {
  return days
    .filter((d) => ((d.bitval ?? d.val) & 0xff & bits) > 0)
    .map((d) => String(d.bitval ?? d.val));
}

function daysToBitmask(values: string[]): number {
  return values.reduce((acc, v) => acc | Number(v), 0) & 0x7f;
}

function readBitmask(raw: { val?: number } | number | undefined): number {
  if (typeof raw === 'number') return raw;
  return raw?.val ?? 0;
}

interface ScheduleEditorProps {
  schedule: ScheduleRecord;
  circuits: CircuitItem[];
  scheduleDays: DayItem[];
  scheduleTypes: EnumItem[];
}

function ScheduleEditor({ schedule, circuits, scheduleDays, scheduleTypes }: ScheduleEditorProps) {
  const queryClient = useQueryClient();
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(ScheduleSchema),
    values: {
      id: schedule.id,
      circuit: schedule.circuit ?? 0,
      startTime: schedule.startTime ?? 480,
      endTime: schedule.endTime ?? 1020,
      scheduleDays: readBitmask(schedule.scheduleDays),
      scheduleType:
        typeof schedule.scheduleType === 'number'
          ? schedule.scheduleType
          : (schedule.scheduleType?.val ?? scheduleTypes[0]?.val ?? 0),
    },
  });
  const save = useMutation({
    mutationFn: async (values: ScheduleFormValues) => {
      await putScheduleConfig(values);
    },
    onSuccess: () => {
      toast.success('Schedule saved');
      void queryClient.invalidateQueries({ queryKey: ['config', 'schedules'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const remove = useMutation({
    mutationFn: async () => {
      await deleteScheduleConfig({ id: schedule.id });
    },
    onSuccess: () => {
      toast.success('Schedule deleted');
      void queryClient.invalidateQueries({ queryKey: ['config', 'schedules'] });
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
              {schedule.display ?? (schedule.id < 0 ? 'New Schedule' : `Schedule ${schedule.id}`)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                name="scheduleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Occurrence</FormLabel>
                    <Select
                      value={String(field.value ?? 0)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {scheduleTypes.map((t) => (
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
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <TimeSpinner
                        value={minutesToTime(field.value ?? 0)}
                        onChange={(v) => field.onChange(timeToMinutes(v))}
                        aria-label="Start time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                      <TimeSpinner
                        value={minutesToTime(field.value ?? 0)}
                        onChange={(v) => field.onChange(timeToMinutes(v))}
                        aria-label="End time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="scheduleDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days</FormLabel>
                  <FormControl>
                    <ToggleGroup
                      type="multiple"
                      value={bitmaskToDays(field.value ?? 0, scheduleDays)}
                      onValueChange={(v) => field.onChange(daysToBitmask(v))}
                      aria-label="Schedule days"
                    >
                      {scheduleDays.map((d) => (
                        <ToggleGroupItem
                          key={d.val}
                          value={String(d.bitval ?? d.val)}
                          aria-label={d.desc ?? d.name ?? String(d.val)}
                        >
                          {(d.desc ?? d.name ?? '').slice(0, 2)}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2">
              {schedule.id > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (window.confirm(`Delete schedule ${schedule.id}?`)) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  Delete
                </Button>
              ) : null}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save Schedule'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

export function SchedulesConfigPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['config', 'schedules'],
    queryFn: fetchScheduleOptions,
  });
  const opts = data as ScheduleOptions | undefined;

  if (isLoading || !opts) {
    return <Skeleton className="h-48 w-full" />;
  }

  const schedules = (opts.schedules ?? []).slice().sort((a, b) => a.id - b.id);
  const circuits = opts.circuits ?? [];
  const scheduleDays = opts.scheduleDays ?? [];
  const scheduleTypes = opts.scheduleTypes ?? [];

  return (
    <div className="space-y-3">
      {schedules.length === 0 ? (
        <p className="text-muted-foreground text-sm">No schedules configured.</p>
      ) : (
        schedules.map((s) => (
          <ScheduleEditor
            key={s.id}
            schedule={s}
            circuits={circuits}
            scheduleDays={scheduleDays}
            scheduleTypes={scheduleTypes}
          />
        ))
      )}
    </div>
  );
}
