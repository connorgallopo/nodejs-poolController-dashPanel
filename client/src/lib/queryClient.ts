import { QueryClient } from '@tanstack/react-query';

// Live socket events keep cache fresh, so queries shouldn't auto-refetch on
// focus or staleness — that role belongs to useSocketSync. One retry on a
// hard error is enough; mutations don't retry at all to keep the optimistic
// flow predictable.
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: Infinity, refetchOnWindowFocus: false, retry: 1 },
      mutations: { retry: 0 },
    },
  });
}
