import {
  useMutation,
  useQueryClient,
  type QueryClient,
  type QueryKey,
  type UseMutationResult,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { register, unregister, drain } from './inFlightMutations';
import {
  cancelDelays,
  setBodyHeatMode,
  setBodySetpoint,
  setCircuitGroupState,
  setCircuitState,
  setFeatureState,
  setLightGroupState,
  setLightTheme,
} from './api';
import type { Body, Circuit } from './schemas';

// Generic optimistic-mutation factory. Each callsite supplies the entity-key
// generator (used to gate broadcasts via inFlightMutations), the cache
// QueryKey, an optimistic patcher, and the actual REST mutationFn. The
// lifecycle from spec §7.1 is the same for every entity:
//   onMutate → snapshot, optimistic patch, register mutationId
//   onError  → restore snapshot + toast
//   onSettled→ unregister + drain queued broadcasts

interface MutationContext<TSnapshot> {
  snapshot: TSnapshot;
  mutationId: string;
  key: string;
}

interface EntityMutationConfig<TVars, TData> {
  entityKey: (vars: TVars) => string;
  queryKey: QueryKey;
  mutationFn: (vars: TVars) => Promise<TData>;
  applyOptimistic: (qc: QueryClient, vars: TVars) => void;
  errorMessage?: string;
}

let mutationCounter = 0;
function nextMutationId(key: string): string {
  mutationCounter += 1;
  return `${key}:${Date.now()}:${mutationCounter}`;
}

export function useEntityMutation<TVars, TData, TSnapshot>(
  config: EntityMutationConfig<TVars, TData>,
): UseMutationResult<TData, Error, TVars, MutationContext<TSnapshot>> {
  const qc = useQueryClient();
  return useMutation<TData, Error, TVars, MutationContext<TSnapshot>>({
    mutationFn: config.mutationFn,
    onMutate: async (vars) => {
      const key = config.entityKey(vars);
      const mutationId = nextMutationId(key);
      register(key, mutationId);

      await qc.cancelQueries({ queryKey: config.queryKey });
      const snapshot = qc.getQueryData<TSnapshot>(config.queryKey) as TSnapshot;
      config.applyOptimistic(qc, vars);

      return { snapshot, mutationId, key };
    },
    onError: (err, _vars, ctx) => {
      if (ctx) qc.setQueryData(config.queryKey, ctx.snapshot);
      const message =
        config.errorMessage ?? (err instanceof Error ? err.message : 'mutation failed');
      toast.error(message);
    },
    onSettled: (_data, _err, _vars, ctx) => {
      if (!ctx) return;
      unregister(ctx.key, ctx.mutationId);
      drain(ctx.key);
    },
  });
}

// --- per-entity hooks --------------------------------------------------------

interface ToggleVars {
  id: number;
  isOn: boolean;
}

function patchListItem<T extends { id: number }>(
  qc: QueryClient,
  key: QueryKey,
  id: number,
  patch: Partial<T>,
): void {
  qc.setQueryData<T[]>(key, (prev) => {
    const list = Array.isArray(prev) ? prev : [];
    const idx = list.findIndex((item) => item?.id === id);
    if (idx === -1) return [...list, { id, ...patch } as T];
    const next = list.slice();
    const existing = list[idx] as T;
    next[idx] = { ...existing, ...patch };
    return next;
  });
}

export function useCircuitMutation() {
  return useEntityMutation<ToggleVars, Circuit, Circuit[] | undefined>({
    entityKey: ({ id }) => `circuit:${id}`,
    queryKey: ['circuits'],
    mutationFn: ({ id, isOn }) => setCircuitState(id, isOn ? 1 : 0),
    applyOptimistic: (qc, { id, isOn }) => patchListItem<Circuit>(qc, ['circuits'], id, { isOn }),
  });
}

export function useFeatureMutation() {
  return useEntityMutation<ToggleVars, Circuit, Circuit[] | undefined>({
    entityKey: ({ id }) => `feature:${id}`,
    queryKey: ['features'],
    mutationFn: ({ id, isOn }) => setFeatureState(id, isOn ? 1 : 0),
    applyOptimistic: (qc, { id, isOn }) => patchListItem<Circuit>(qc, ['features'], id, { isOn }),
  });
}

export function useCircuitGroupMutation() {
  return useEntityMutation<ToggleVars, Circuit, Circuit[] | undefined>({
    entityKey: ({ id }) => `circuitGroup:${id}`,
    queryKey: ['circuitGroups'],
    mutationFn: ({ id, isOn }) => setCircuitGroupState(id, isOn ? 1 : 0),
    applyOptimistic: (qc, { id, isOn }) =>
      patchListItem<Circuit>(qc, ['circuitGroups'], id, { isOn }),
  });
}

export function useLightGroupMutation() {
  return useEntityMutation<ToggleVars, Circuit, Circuit[] | undefined>({
    entityKey: ({ id }) => `lightGroup:${id}`,
    queryKey: ['lights', 'groups'],
    mutationFn: ({ id, isOn }) => setLightGroupState(id, isOn ? 1 : 0),
    applyOptimistic: (qc, { id, isOn }) =>
      patchListItem<Circuit>(qc, ['lights', 'groups'], id, { isOn }),
  });
}

export function useLightPowerMutation() {
  // Light power is just a circuit toggle on the IntelliCenter side. Kept as a
  // distinct hook so the LightControl call site reads naturally.
  return useCircuitMutation();
}

interface LightThemeVars {
  id: number;
  theme: number;
}

export function useLightThemeMutation() {
  return useEntityMutation<LightThemeVars, Circuit, Circuit[] | undefined>({
    entityKey: ({ id }) => `circuit:${id}`,
    queryKey: ['circuits'],
    mutationFn: ({ id, theme }) => setLightTheme(id, theme),
    applyOptimistic: (qc, { id, theme }) =>
      patchListItem<Circuit>(qc, ['circuits'], id, { lightingTheme: { val: theme } }),
  });
}

interface BodySetpointVars {
  id: number;
  heatSetpoint: number;
}

export function useBodySetpointMutation() {
  return useEntityMutation<BodySetpointVars, Body, Body[] | undefined>({
    entityKey: ({ id }) => `body:${id}`,
    queryKey: ['bodies'],
    mutationFn: ({ id, heatSetpoint }) => setBodySetpoint(id, heatSetpoint),
    applyOptimistic: (qc, { id, heatSetpoint }) =>
      patchListItem<Body>(qc, ['bodies'], id, { setPoint: heatSetpoint }),
  });
}

interface HeatModeVars {
  id: number;
  mode: number;
}

export function useHeatModeMutation() {
  return useEntityMutation<HeatModeVars, Body, Body[] | undefined>({
    entityKey: ({ id }) => `body:${id}`,
    queryKey: ['bodies'],
    mutationFn: ({ id, mode }) => setBodyHeatMode(id, mode),
    applyOptimistic: (qc, { id, mode }) =>
      patchListItem<Body>(qc, ['bodies'], id, { heatMode: { val: mode } }),
  });
}

export function useClearDelaysMutation() {
  // Cancel-delays is a singleton action with no payload and no per-entity
  // gating. Using useEntityMutation with a fixed key keeps the lifecycle
  // consistent with everything else.
  return useEntityMutation<void, unknown, unknown>({
    entityKey: () => 'system:delays',
    queryKey: ['system', 'delays'],
    mutationFn: () => cancelDelays(),
    applyOptimistic: (qc) =>
      qc.setQueryData(['system', 'delays'], (prev: unknown) => ({
        ...(typeof prev === 'object' && prev ? prev : {}),
        valveDelay: false,
        heaterStartupDelay: false,
        heaterCooldownDelay: false,
        cleanerStartDelay: false,
        cleanerSolarDelay: false,
        delayTime: 0,
      })),
  });
}
