import { TEST_SESSIONS } from '@/testSupport/sessions';
import { filterSessions } from '@/utils/filterSessions';

describe('filterSessions', () => {
  it('returns every session with no filter', () => {
    expect(filterSessions(TEST_SESSIONS, '', 'All')).toHaveLength(8);
  });

  it('matches a tutor name without case sensitivity', () => {
    const result = filterSessions(TEST_SESSIONS, 'ANA', 'All');
    expect(result).toHaveLength(1);
    expect(result[0]?.subject).toBe('Data Structures');
  });

  it('matches a subject and a category together', () => {
    expect(filterSessions(TEST_SESSIONS, 'calculus', 'Math')).toHaveLength(1);
    expect(filterSessions(TEST_SESSIONS, 'calculus', 'Science')).toHaveLength(0);
  });

  it('filters by category only', () => {
    const programming = filterSessions(TEST_SESSIONS, '   ', 'Programming');
    expect(programming.map((session) => session.id)).toEqual([1, 3, 8]);
  });
});
