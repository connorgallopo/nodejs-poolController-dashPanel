import { useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMessageStore } from './messageStore';
import { type LogMessage } from './types';

// Upload a packet log to the dashpanel server, then load the returned
// messages into the live list. Mirrors uploadLog.widget.js: pause live
// logging, clear the list, push each entry through the bulk-add path,
// and finalize.
export function UploadLog() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const setPaused = useMessageStore((s) => s.setPaused);
  const clear = useMessageStore((s) => s.clear);
  const addBulk = useMessageStore((s) => s.addBulk);
  const setLoadedFilename = useMessageStore((s) => s.setLoadedFilename);

  const onSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError('Choose a log file to upload.');
      return;
    }
    setError(null);
    setBusy(true);
    setProgress('Uploading…');
    try {
      const fd = new FormData();
      fd.append('logFile', file);
      fd.append('description', description);
      fd.append('preserveFile', 'false');
      const base = import.meta.env.DEV ? 'http://localhost:5150' : '';
      const res = await fetch(`${base}/upload/logFile`, { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`upload failed (${res.status})`);
      const data = (await res.json()) as LogMessage[];
      setProgress(`Loaded ${data.length} messages`);
      setPaused(true);
      clear();
      addBulk(data);
      setLoadedFilename(file.name);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">Upload Log</h2>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          void onSubmit(e);
        }}
      >
        <div className="grid grid-cols-[6rem_1fr] items-center gap-2">
          <Label className="text-xs">Log file</Label>
          <Input ref={fileRef} type="file" className="h-8" accept=".json,.log,.zip" />
        </div>
        <div className="grid grid-cols-[6rem_1fr] items-start gap-2">
          <Label className="mt-2 text-xs">Description</Label>
          <textarea
            className="bg-background min-h-[3rem] rounded border p-2 text-sm"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={100}
          />
        </div>
        {progress ? <p className="text-muted-foreground text-xs">{progress}</p> : null}
        {error ? <p className="text-destructive text-xs">{error}</p> : null}
        <div className="flex justify-end">
          <Button size="sm" type="submit" disabled={busy}>
            {busy ? 'Processing…' : 'Begin Processing File'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
