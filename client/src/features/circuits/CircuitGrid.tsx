import type { Circuit } from '@/lib/schemas';
import { CircuitTile } from './CircuitTile';

interface CircuitGridProps {
  circuits: Circuit[];
  onToggle?: (id: number, next: boolean) => void;
}

// Responsive grid wrapper around CircuitTile. The dashboard's home view
// renders this as the primary control surface.
export function CircuitGrid({ circuits, onToggle }: CircuitGridProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {circuits.map((circuit) => (
        <CircuitTile
          key={circuit.id}
          data={circuit}
          onToggle={(next) => onToggle?.(circuit.id, next)}
        />
      ))}
    </div>
  );
}
