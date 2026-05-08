import { lazy } from 'react';

// Lazy-imported dialog surfaces. Each chunks separately so the dashboard
// initial bundle doesn't pay for code paths a user might never open. See
// spec §13 for the bundle budget rationale.
export const SettingsDialog = lazy(() =>
  import('./SettingsDialog').then((m) => ({ default: m.SettingsDialog })),
);
export const ServiceModeDialog = lazy(() =>
  import('./ServiceModeDialog').then((m) => ({ default: m.ServiceModeDialog })),
);
export const REMBindingDialog = lazy(() =>
  import('./REMBindingDialog').then((m) => ({ default: m.REMBindingDialog })),
);
