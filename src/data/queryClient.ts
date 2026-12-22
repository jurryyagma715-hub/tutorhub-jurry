import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client. Local services are fast, so caching stays short
 * and a screen shows fresh data whenever it is focused again.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
