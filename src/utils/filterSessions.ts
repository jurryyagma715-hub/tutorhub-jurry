import type { CategoryFilter, TutoringSession } from '@/types/tutoring';

/**
 * Pure filter used by the Sessions screen.
 * The search query matches the subject or the tutor name (case-insensitive)
 * and both filters are applied together.
 */
export function filterSessions(
  sessions: readonly TutoringSession[],
  query: string,
  category: CategoryFilter,
): TutoringSession[] {
  const needle = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory = category === 'All' || session.category === category;
    const matchesQuery =
      needle.length === 0 ||
      session.subject.toLowerCase().includes(needle) ||
      session.tutor.toLowerCase().includes(needle);

    return matchesCategory && matchesQuery;
  });
}
