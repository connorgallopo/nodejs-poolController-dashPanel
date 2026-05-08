import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { register, unregister, drain } from './inFlightMutations';
import { setCircuitState } from './api';
import type { Circuit } from './schemas';

// Optimistic mutation factory for circuit on/off. Implements the lifecycle in
// spec §7.1: snapshot, optimistic patch, register the mutation so socketSync
// can defer broadcasts, restore on error, and drain queued broadcasts on
// settle (idempotent if the broadcast already matches the optimistic value).

interface CircuitMutationVars {
  id: number;
  isOn: boolean;
}

interface CircuitMutationContext {
  snapshot: Circuit[] | undefined;
  mutationId: string;
  key: string;
}

let mutationCounter = 0;
function nextMutationId(key: string): string {
  mutationCounter += 1;
  return `${key}:${Date.now()}:${mutationCounter}`;
}

export function useCircuitMutation() {
  const qc = useQueryClient();
  return useMutation<Circuit, Error, CircuitMutationVars, CircuitMutationContext>({
    mutationFn: ({ id, isOn }) => setCircuitState(id, isOn ? 1 : 0),
    onMutate: async ({ id, isOn }) => {
      const key = `circuit:${id}`;
      const mutationId = nextMutationId(key);
      register(key, mutationId);

      await qc.cancelQueries({ queryKey: ['circuits'] });
      const snapshot = qc.getQueryData<Circuit[]>(['circuits']);

      qc.setQueryData<Circuit[]>(['circuits'], (prev) => {
        const list = Array.isArray(prev) ? prev : [];
        const idx = list.findIndex((c) => c?.id === id);
        if (idx === -1) return [...list, { id, isOn }];
        const next = list.slice();
        next[idx] = { ...list[idx], id, isOn };
        return next;
      });

      return { snapshot, mutationId, key };
    },
    onError: (err, _vars, ctx) => {
      if (ctx) qc.setQueryData(['circuits'], ctx.snapshot);
      toast.error(err instanceof Error ? err.message : 'mutation failed');
    },
    onSettled: (_data, _err, _vars, ctx) => {
      if (!ctx) return;
      unregister(ctx.key, ctx.mutationId);
      drain(ctx.key);
    },
  });
}
