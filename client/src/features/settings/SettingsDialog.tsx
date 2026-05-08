import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SecurityStatus {
  enabled?: boolean;
  hasPassword?: boolean;
  lockUiStyle?: 'LOCKED_VISIBLE' | 'HIDE_SHOW_LOCK_ICON';
}

const BASE = import.meta.env.DEV ? 'http://localhost:5150' : '';

async function fetchSecurityStatus(): Promise<SecurityStatus> {
  const res = await fetch(`${BASE}/security/status`);
  if (!res.ok) throw new Error(`security ${res.status}`);
  return (await res.json()) as SecurityStatus;
}

async function setLockStyle(lockUiStyle: SecurityStatus['lockUiStyle']): Promise<void> {
  const res = await fetch(`${BASE}/config/security`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lockUiStyle }),
  });
  if (!res.ok) throw new Error(`saveStyle ${res.status}`);
}

async function setPassword(password: string): Promise<void> {
  const res = await fetch(`${BASE}/security/setPassword`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error(`setPassword ${res.status}`);
}

async function toggleSecurity(enable: boolean): Promise<void> {
  const url = enable ? '/security/enable' : '/security/disable';
  const res = await fetch(`${BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error(`toggle ${res.status}`);
}

// Replaces the legacy pic.settingsPanel widget. Currently exposes the
// security tab only — lockUI style, password change, and enable/disable.
// Other tabs from the legacy widget (general appearance, about) are
// stubbed for follow-up milestones.
export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const queryClient = useQueryClient();
  const { data: security } = useQuery({
    queryKey: ['security', 'status'],
    queryFn: fetchSecurityStatus,
    enabled: open,
  });
  const [pendingStyle, setPendingStyle] = useState<SecurityStatus['lockUiStyle']>(
    security?.lockUiStyle ?? 'LOCKED_VISIBLE',
  );
  const [password, setPasswordInput] = useState('');

  useEffect(() => {
    if (security?.lockUiStyle) setPendingStyle(security.lockUiStyle);
  }, [security?.lockUiStyle]);

  const styleMutation = useMutation({
    mutationFn: (style: SecurityStatus['lockUiStyle']) => setLockStyle(style),
    onSuccess: () => {
      toast.success('Lock UI style updated');
      void queryClient.invalidateQueries({ queryKey: ['security', 'status'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const passwordMutation = useMutation({
    mutationFn: (pw: string) => setPassword(pw),
    onSuccess: () => {
      toast.success('Password updated');
      setPasswordInput('');
      void queryClient.invalidateQueries({ queryKey: ['security', 'status'] });
    },
    onError: (err: Error) => toast.error(`Save failed: ${err.message}`),
  });
  const toggleMutation = useMutation({
    mutationFn: (enable: boolean) => toggleSecurity(enable),
    onSuccess: () => {
      toast.success('Security state updated');
      void queryClient.invalidateQueries({ queryKey: ['security', 'status'] });
    },
    onError: (err: Error) => toast.error(`Toggle failed: ${err.message}`),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Dashboard preferences and security.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="security">
          <TabsList>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>
          <TabsContent value="security" className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="lock-style">Lock UI Style</Label>
              <Select
                value={pendingStyle ?? 'LOCKED_VISIBLE'}
                onValueChange={(v) => {
                  setPendingStyle(v as SecurityStatus['lockUiStyle']);
                  styleMutation.mutate(v as SecurityStatus['lockUiStyle']);
                }}
              >
                <SelectTrigger id="lock-style">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOCKED_VISIBLE">Locked Visible</SelectItem>
                  <SelectItem value="HIDE_SHOW_LOCK_ICON">Hide + Lock Icon</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="flex gap-2">
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={security?.hasPassword ? '••••••••' : 'Enter password'}
                  maxLength={20}
                />
                <Button
                  type="button"
                  onClick={() => passwordMutation.mutate(password)}
                  disabled={passwordMutation.isPending}
                >
                  Save
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">Blank password disables security.</p>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm">
                Security is {security?.enabled ? 'enabled' : 'disabled'}.
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => toggleMutation.mutate(!security?.enabled)}
                disabled={toggleMutation.isPending}
              >
                {security?.enabled ? 'Disable Security' : 'Enable Security'}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="about" className="pt-2">
            <p className="text-muted-foreground text-sm">dashPanel — modernized React UI.</p>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
