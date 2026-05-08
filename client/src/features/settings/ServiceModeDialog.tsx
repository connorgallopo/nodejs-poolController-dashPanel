import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface ServiceModeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BASE = import.meta.env.DEV ? 'http://localhost:5150' : '';

interface PanelModeBody {
  mode: 'auto' | 'service' | 'timeout';
  timeout?: number;
}

async function setPanelMode(body: PanelModeBody): Promise<void> {
  const res = await fetch(`${BASE}/state/panelMode`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`panelMode ${res.status}`);
}

// Replaces pic.serviceModePanel. Three modes: Auto returns control,
// Service holds the panel until manually unlocked, Timeout reverts after a
// duration. The legacy widget put the timeout values in a nested dialog;
// we collapse that into the same surface to save one click.
export function ServiceModeDialog({ open, onOpenChange }: ServiceModeDialogProps) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const mutation = useMutation({
    mutationFn: (body: PanelModeBody) => setPanelMode(body),
    onSuccess: (_data, vars) => {
      toast.success(`Panel set to ${vars.mode}`);
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(`Failed: ${err.message}`),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Service Mode</DialogTitle>
          <DialogDescription>
            Service or timeout modes disable circuits and return local control to connected
            equipment.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-md border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs">
            <strong>Warning:</strong> Equipment may start at any time. Remove power before
            servicing.
          </div>
          <div className="grid grid-cols-1 gap-2">
            <Button
              variant="outline"
              onClick={() => mutation.mutate({ mode: 'auto' })}
              disabled={mutation.isPending}
            >
              Auto
            </Button>
            <Button
              variant="outline"
              onClick={() => mutation.mutate({ mode: 'service' })}
              disabled={mutation.isPending}
            >
              Service (until restart)
            </Button>
          </div>
          <div className="space-y-2 border-t pt-3">
            <p className="text-sm font-medium">Timeout Mode</p>
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor="svc-hours">Hours</Label>
                <Input
                  id="svc-hours"
                  type="number"
                  min={0}
                  max={999}
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value) || 0)}
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label htmlFor="svc-mins">Minutes</Label>
                <Input
                  id="svc-mins"
                  type="number"
                  min={0}
                  max={59}
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value) || 0)}
                />
              </div>
              <Button
                onClick={() => {
                  const sec = hours * 3600 + minutes * 60;
                  if (!sec) {
                    toast.error('Enter a non-zero duration');
                    return;
                  }
                  mutation.mutate({ mode: 'timeout', timeout: sec });
                }}
                disabled={mutation.isPending}
              >
                Begin Timeout
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
