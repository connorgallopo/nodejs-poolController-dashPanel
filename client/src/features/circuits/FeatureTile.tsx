import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useFeatureMutation } from '@/lib/mutations';
import type { Feature } from '@/lib/schemas';

interface FeatureTileProps {
  data: Feature;
  onToggle?: (next: boolean) => void;
}

// Feature tile — same UX as a circuit, separate concept on IntelliCenter
// (features 129-132 are virtual circuits backed by the controller logic).
export function FeatureTile({ data, onToggle }: FeatureTileProps) {
  const mutation = useFeatureMutation();
  const isOn = typeof data.isOn === 'boolean' ? data.isOn : false;
  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next);
    else mutation.mutate({ id: data.id, isOn: next });
  };
  return (
    <Card className="flex flex-row items-center justify-between p-3">
      <div className="text-sm font-medium">{data.name ?? `Feature ${data.id}`}</div>
      <Switch
        checked={isOn}
        onCheckedChange={handleToggle}
        aria-label={`Toggle ${data.name ?? `feature ${data.id}`}`}
      />
    </Card>
  );
}
