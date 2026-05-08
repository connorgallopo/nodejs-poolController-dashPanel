import { cn } from '@/lib/cn';

type Status = 'connected' | 'connecting' | 'disconnected';

interface ConnectionStatusProps {
  status: Status;
  label?: string;
}

// Tiny pill that flips green/amber/red based on the live socket state.
// Real status comes from the SocketProvider in M4.
export function ConnectionStatus({ status, label }: ConnectionStatusProps) {
  const tone =
    status === 'connected'
      ? 'bg-ok text-white'
      : status === 'connecting'
        ? 'bg-yellow-500 text-white'
        : 'bg-error text-white';
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs', tone)}
      role="status"
      aria-live="polite"
    >
      <span className="size-1.5 rounded-full bg-white/70" aria-hidden />
      {label ?? status}
    </span>
  );
}
