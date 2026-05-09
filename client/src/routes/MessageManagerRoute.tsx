import { Suspense, useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageManagerHeader } from '@/features/messages/MessageManagerHeader';
import { MessageList } from '@/features/messages/MessageList';
import { MessageDetail } from '@/features/messages/MessageDetail';
import {
  LazyEditMessage,
  LazyEditQueue,
  LazyLoadQueue,
  LazySendMessageQueue,
  LazyUploadLog,
  LazyEntityFlow,
} from '@/features/messages/lazy';
import { useSocket } from '@/lib/socketProvider';
import { useMessageStore } from '@/features/messages/messageStore';
import { type QueueMeta } from '@/features/messages/EditQueue';

// Top-level message-manager layout. Subscribes to the msgLogger channel
// (legacy: `socket.emit('sendLogMessages', true)`) on mount so the live
// list starts receiving packets immediately, and emits `false` on
// unmount to ask the server to stop pushing.
export function MessageManagerRoute() {
  const socket = useSocket();
  const setReceiving = useMessageStore((s) => s.setReceiving);

  useEffect(() => {
    // The legacy code only emits this *after* socket.connected, but
    // socket.io queues events until the connection upgrades, so it's
    // safe to fire immediately and again on every connect.
    const enable = () => {
      socket.emit('sendLogMessages', true);
      setReceiving(true);
    };
    enable();
    socket.on('connect', enable);
    return () => {
      socket.off('connect', enable);
      socket.emit('sendLogMessages', false);
      setReceiving(false);
    };
  }, [socket, setReceiving]);

  const [queueMeta, setQueueMeta] = useState<QueueMeta>({ name: '', description: '' });

  return (
    <div className="bg-background text-foreground min-h-screen">
      <MessageManagerHeader />
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <MessageList />
          <Tabs defaultValue="entity" className="w-full">
            <TabsList>
              <TabsTrigger value="entity">Entity Flow</TabsTrigger>
              <TabsTrigger value="upload">Upload Log</TabsTrigger>
              <TabsTrigger value="send">Send Queue</TabsTrigger>
              <TabsTrigger value="queues">Saved Queues</TabsTrigger>
            </TabsList>
            <TabsContent value="entity">
              <Suspense fallback={<TabFallback />}>
                <LazyEntityFlow />
              </Suspense>
            </TabsContent>
            <TabsContent value="upload">
              <Suspense fallback={<TabFallback />}>
                <LazyUploadLog />
              </Suspense>
            </TabsContent>
            <TabsContent value="send">
              <Suspense fallback={<TabFallback />}>
                <div className="space-y-4">
                  <LazyEditMessage />
                  <LazySendMessageQueue />
                </div>
              </Suspense>
            </TabsContent>
            <TabsContent value="queues">
              <Suspense fallback={<TabFallback />}>
                <div className="space-y-4">
                  <LazyEditQueue initial={queueMeta} onSave={setQueueMeta} />
                  <LazyLoadQueue
                    onLoad={(id) => {
                      // Hand off to the SendMessageQueue tab through metadata.
                      // The full server round-trip (fetch+populate) lives in
                      // a follow-up; for now we just record the choice.
                      setQueueMeta((cur) => ({ ...cur, id }));
                    }}
                  />
                </div>
              </Suspense>
            </TabsContent>
          </Tabs>
        </div>
        <div>
          <MessageDetail />
        </div>
      </div>
    </div>
  );
}

function TabFallback() {
  return (
    <div className="text-muted-foreground p-6 text-sm" role="status" aria-live="polite">
      Loading…
    </div>
  );
}
