import { useEffect, useState } from 'react';
import { getSocket } from '@/lib/socket';

interface ControllerPayload {
  name?: string;
}

export function PreviewRoute() {
  const [name, setName] = useState<string>('connecting…');

  useEffect(() => {
    const s = getSocket();
    const onController = (data: ControllerPayload) => {
      setName(data.name ?? 'unknown');
    };
    s.on('controller', onController);
    return () => {
      s.off('controller', onController);
    };
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">hello, {name}</h1>
      <p className="text-muted-foreground mt-2">M1 smoke route. Replaced in M4.</p>
    </div>
  );
}
