import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ChemicalDose } from '@/lib/schemas';

interface DoseHistoryProps {
  doses: ChemicalDose[];
}

// Recent dose log. Renders an empty state until M4 wires up real history
// from the doseHistory queue on the chem controller substate.
export function DoseHistory({ doses }: DoseHistoryProps) {
  if (doses.length === 0) {
    return <p className="text-muted-foreground text-sm">No recent doses.</p>;
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Started</TableHead>
          <TableHead>Chem</TableHead>
          <TableHead className="text-right">Volume</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {doses.map((dose) => (
          <TableRow key={dose.id}>
            <TableCell className="text-xs">{dose.start ?? '—'}</TableCell>
            <TableCell>{dose.chem ?? dose.type ?? '—'}</TableCell>
            <TableCell className="text-right tabular-nums">{dose.volumeDosed ?? 0}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
