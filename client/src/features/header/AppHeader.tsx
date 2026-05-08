import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchController } from '@/lib/api';
import type { Controller } from '@/lib/schemas';
import { ConnectionStatus } from './ConnectionStatus';
import { ThemePicker } from './ThemePicker';
import { useConnectionStatus } from '@/lib/connectionStatus';

interface AppHeaderProps {
  // Allow tests to inject a fixture without spinning up MSW. Production code
  // should leave this undefined and let the component fetch on its own.
  equipment?: Controller;
}

// Top app bar — composes the controller header, the live connection
// indicator, and the theme switcher. Reads `controller` from the TanStack
// cache; useSocketSync keeps it fresh as broadcasts arrive.
export function AppHeader({ equipment }: AppHeaderProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['controller'],
    queryFn: fetchController,
    enabled: equipment === undefined,
  });
  const status = useConnectionStatus();
  const controller = equipment ?? data;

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
      </div>
    </Card>
  );
}
