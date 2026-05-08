import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '@/lib/socketProvider';
import { useSocketSync } from '@/lib/useSocketSync';

// Hookmount-only component: pulls the socket and query client off context and
// wires the global socket→cache sync once. Kept separate from DashboardRoute
// so route components stay free of side-effecting hooks.
export function SocketSyncMount() {
  const socket = useSocket();
  const qc = useQueryClient();
  useSocketSync(socket, qc);
  return null;
}
