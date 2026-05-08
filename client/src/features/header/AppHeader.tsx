import { Suspense, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Settings as SettingsIcon } from 'lucide-react';
import { fetchController } from '@/lib/api';
import type { Controller } from '@/lib/schemas';
import { ConnectionStatus } from './ConnectionStatus';
import { ThemePicker } from './ThemePicker';
import { useConnectionStatus } from '@/lib/connectionStatus';
import { ConfigRoute } from '@/routes/ConfigRoute';
import { SettingsDialog, ServiceModeDialog, REMBindingDialog } from '@/features/settings/lazy';

interface AppHeaderProps {
  // Allow tests to inject a fixture without spinning up MSW. Production code
  // should leave this undefined and let the component fetch on its own.
  equipment?: Controller;
}

// Top app bar — composes the controller header, the live connection
// indicator, theme switcher, and a gear menu that opens the configuration
// sheet plus the lazy dialogs (Settings, Service Mode, REM Binding).
export function AppHeader({ equipment }: AppHeaderProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['controller'],
    queryFn: fetchController,
    enabled: equipment === undefined,
  });
  const status = useConnectionStatus();
  const controller = equipment ?? data;

  const [configOpen, setConfigOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [remOpen, setRemOpen] = useState(false);

  return (
    <Card className="m-4 flex flex-row items-center justify-between p-4">
      <div className="min-w-0 flex-1">
        {isLoading && !controller ? (
          <Skeleton className="h-5 w-40" />
        ) : (
          <>
            <h1 className="truncate text-base font-semibold">
              {controller?.name ?? controller?.model ?? controller?.controllerType ?? 'dashPanel'}
            </h1>
            {controller?.softwareVersion ? (
              <p className="text-muted-foreground text-xs">v{controller.softwareVersion}</p>
            ) : null}
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <ConnectionStatus status={status} />
        <ThemePicker />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" aria-label="Settings menu">
              <SettingsIcon className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setConfigOpen(true)}>Configuration</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>Settings</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setServiceOpen(true)}>Service Mode</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setRemOpen(true)}>REM Binding</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Sheet open={configOpen} onOpenChange={setConfigOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Configuration</SheetTitle>
            <SheetDescription>Edit pool, schedules, and equipment settings.</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            <ConfigRoute />
          </div>
        </SheetContent>
      </Sheet>
      <Suspense fallback={null}>
        {settingsOpen ? (
          <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
        ) : null}
        {serviceOpen ? (
          <ServiceModeDialog open={serviceOpen} onOpenChange={setServiceOpen} />
        ) : null}
        {remOpen ? <REMBindingDialog open={remOpen} onOpenChange={setRemOpen} /> : null}
      </Suspense>
    </Card>
  );
}
