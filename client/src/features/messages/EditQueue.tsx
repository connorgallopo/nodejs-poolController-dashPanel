import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface QueueMeta {
  id?: number | undefined;
  name: string;
  description?: string | undefined;
}

interface EditQueueProps {
  initial?: QueueMeta;
  onSave: (q: QueueMeta) => void;
}

// Edits queue metadata (name, description). Mirrors editQueue.widget.js
// — that widget only ever captured a name and a 100-char description.
export function EditQueue({ initial, onSave }: EditQueueProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    setError(null);
    onSave({ id: initial?.id, name: name.trim(), description: description.trim() });
  };

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">{initial?.id ? 'Edit Queue' : 'Create Queue'}</h2>
      <div className="grid grid-cols-[6rem_1fr] items-center gap-2">
        <Label className="text-xs">Name</Label>
        <Input
          maxLength={27}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8"
        />
      </div>
      <div className="grid grid-cols-[6rem_1fr] items-start gap-2">
        <Label className="mt-2 text-xs">Description</Label>
        <textarea
          maxLength={100}
          className="bg-background min-h-[4rem] rounded border p-2 text-sm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {error ? <p className="text-destructive text-xs">{error}</p> : null}
      <div className="flex justify-end">
        <Button size="sm" onClick={save}>
          Save Queue
        </Button>
      </div>
    </Card>
  );
}
