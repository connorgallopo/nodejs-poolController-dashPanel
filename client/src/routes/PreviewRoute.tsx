import { useEffect, useState } from 'react';
import { useSocket } from '@/lib/socketProvider';

interface ControllerPayload {
  name?: string;
}

export function PreviewRoute() {
  const socket = useSocket();
  const [name, setName] = useState<string>('connecting…');

  useEffect(() => {
    const onController = (data: ControllerPayload) => {
      setName(data.name ?? 'unknown');
    };
    socket.on('controller', onController);
    return () => {
      socket.off('controller', onController);
    };
  }, [socket]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">hello, {name}</h1>
      <p className="text-muted-foreground mt-2">M1 smoke route. Replaced in M4.</p>
    </div>
  );
}
