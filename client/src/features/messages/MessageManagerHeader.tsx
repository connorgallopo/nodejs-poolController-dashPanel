import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchController } from '@/lib/api';
import type { Controller } from '@/lib/schemas';
import { ConnectionStatus } from '@/features/header/ConnectionStatus';
import { ThemePicker } from '@/features/header/ThemePicker';
import { useConnectionStatus } from '@/lib/connectionStatus';

interface MessageManagerHeaderProps {
  // Mirrors AppHeader: tests inject a fixture controller; production fetches.
  equipment?: Controller;
}

// Slimmer header for the Message Manager page. Drops the gear menu (no
// configuration UI lives on this page) but keeps the controller name,
// connection indicator, and theme picker so the page feels at home next to
// the dashboard.
export function MessageManagerHeader({ equipment }: MessageManagerHeaderProps) {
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
              Message Manager
              {controller?.name ? (
                <span className="text-muted-foreground ml-2 text-sm font-normal">
                  · {controller.name}
                </span>
              ) : null}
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
