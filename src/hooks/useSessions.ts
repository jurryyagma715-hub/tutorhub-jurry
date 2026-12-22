import { useQuery } from '@tanstack/react-query';

import { fetchSessionById, fetchSessions, sessionsQueryKey } from '@/services/sessionsService';

export function useSessionsQuery() {
  return useQuery({
    queryKey: sessionsQueryKey,
    queryFn: fetchSessions,
  });
}

export function useSessionQuery(sessionId: number) {
  return useQuery({
    queryKey: [...sessionsQueryKey, sessionId],
    queryFn: () => fetchSessionById(sessionId),
  });
}
