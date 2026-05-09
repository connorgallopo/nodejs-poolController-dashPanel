import { lazy } from 'react';

// Lazy entry points. The Message Manager initial chunk only needs the
// MessageList and MessageDetail wired up; everything else is opened from
// a tab/popover so React.lazy splits them into separate chunks.
export const LazyEditMessage = lazy(() =>
  import('./EditMessage').then((m) => ({ default: m.EditMessage })),
);
export const LazyEditQueue = lazy(() =>
  import('./EditQueue').then((m) => ({ default: m.EditQueue })),
);
export const LazyLoadQueue = lazy(() =>
  import('./LoadQueue').then((m) => ({ default: m.LoadQueue })),
);
export const LazySendMessageQueue = lazy(() =>
  import('./SendMessageQueue').then((m) => ({ default: m.SendMessageQueue })),
);
export const LazyUploadLog = lazy(() =>
  import('./UploadLog').then((m) => ({ default: m.UploadLog })),
);
export const LazyEntityFlow = lazy(() =>
  import('./EntityFlow').then((m) => ({ default: m.EntityFlow })),
);
