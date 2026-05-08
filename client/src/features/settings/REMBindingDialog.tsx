import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

interface REMBindingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Equipment we're binding to. Caller is responsible for the PUT URL.
  target?: {
    label: string;
    saveUrl: string;
    initial?: { connectionId?: string; deviceBinding?: string };
  };
}

interface REMDevice {
  binding?: string;
  uuid?: string;
  name?: string;
}

interface REMServer {
  uuid: string;
  name: string;
  devices: REMDevice[];
}

const BASE = import.meta.env.DEV ? 'http://localhost:5150' : '';

async function fetchServers(): Promise<REMServer[]> {
  const res = await fetch(`${BASE}/config/options/rem/servers`);
  if (!res.ok) throw new Error(`rem ${res.status}`);
  const data = (await res.json()) as { servers?: REMServer[] };
  return data.servers ?? [];
}

async function saveBinding(url: string, body: unknown): Promise<void> {
  const res = await fetch(`${BASE}${url}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`binding ${res.status}`);
}

// Replaces pic.REMBinding from scripts/widgets.js. The legacy widget
// inlined inside body/heater/valve/pump panels; the React version is a
// stand-alone dialog the caller opens with `target` describing where the
// binding should be saved.
export function REMBindingDialog({ open, onOpenChange, target }: REMBindingDialogProps) {
  const { data: servers, isLoading } = useQuery({
    queryKey: ['rem', 'servers'],
    queryFn: fetchServers,
    enabled: open,
  });
  const [connectionId, setConnectionId] = useState('');
  const [deviceBinding, setDeviceBinding] = useState('');

  useEffect(() => {
    if (target?.initial) {
      setConnectionId(target.initial.connectionId ?? '');
      setDeviceBinding(target.initial.deviceBinding ?? '');
    }
  }, [target?.initial]);

  const mutation = useMutation({
    mutationFn: () =>
      saveBinding(target?.saveUrl ?? '/config/general', {
        connectionId,
        deviceBinding,
      }),
    onSuccess: () => {
      toast.success('Binding saved');
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });

  const activeServer = servers?.find((s) => s.uuid === connectionId);
  const devices = activeServer?.devices ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>REM Binding</DialogTitle>
          <DialogDescription>
            Bind {target?.label ?? 'equipment'} to a Relay Emulator server and device.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="rem-server">Connection</Label>
              <Select
                value={connectionId || '__none__'}
                onValueChange={(v) => setConnectionId(v === '__none__' ? '' : v)}
              >
                <SelectTrigger id="rem-server">
                  <SelectValue placeholder="Select server" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No Connection</SelectItem>
                  {(servers ?? []).map((s) => (
                    <SelectItem key={s.uuid} value={s.uuid}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {connectionId && devices.length > 0 ? (
              <div className="space-y-2">
                <Label htmlFor="rem-device">Device</Label>
                <Select value={deviceBinding} onValueChange={setDeviceBinding}>
                  <SelectTrigger id="rem-device">
                    <SelectValue placeholder="Select device" />
                  </SelectTrigger>
                  <SelectContent>
                    {devices.map((d) => (
                      <SelectItem key={d.binding ?? d.uuid ?? ''} value={d.binding ?? d.uuid ?? ''}>
                        {d.name ?? d.binding ?? 'Unnamed'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
