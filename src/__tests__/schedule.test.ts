import {
  ADJACENT_SESSION,
  OVERLAPPING_SESSION,
  TEST_SESSIONS,
} from '@/testSupport/sessions';
import {
  formatSessionSchedule,
  hasConflict,
  minutesToLabel,
  nextSessionStart,
} from '@/utils/schedule';

const DATA_STRUCTURES = TEST_SESSIONS[0]!;

describe('hasConflict', () => {
  it('finds a session on the same date with overlapping times', () => {
    const conflict = hasConflict(DATA_STRUCTURES, [OVERLAPPING_SESSION]);

    expect(conflict?.id).toBe(9);
    expect(conflict?.subject).toBe('Algorithms Review');
  });

  it('returns null when the booked session is on another date', () => {
    const otherDay = TEST_SESSIONS[1]!;
    expect(hasConflict(DATA_STRUCTURES, [otherDay])).toBeNull();
  });

  it('does not treat touching start and end times as a conflict', () => {
    expect(hasConflict(DATA_STRUCTURES, [ADJACENT_SESSION])).toBeNull();
  });

  it('ignores the same session', () => {
    expect(hasConflict(DATA_STRUCTURES, [DATA_STRUCTURES])).toBeNull();
  });

  it('returns the first conflicting session', () => {
    const conflict = hasConflict(DATA_STRUCTURES, [
      OVERLAPPING_SESSION,
      TEST_SESSIONS[2]!,
    ]);

    expect(conflict?.id).toBe(9);
  });

  it('returns null when nothing is booked', () => {
    expect(hasConflict(DATA_STRUCTURES, [])).toBeNull();
  });
});

describe('schedule labels', () => {
  it('formats minutes from midnight', () => {
    expect(minutesToLabel(810)).toBe('1:30 PM');
    expect(minutesToLabel(8 * 60)).toBe('8:00 AM');
    expect(minutesToLabel(0)).toBe('12:00 AM');
  });

  it('formats a date and time range', () => {
    expect(formatSessionSchedule(DATA_STRUCTURES)).toBe('Mon, 21 Dec · 1:00 PM - 3:00 PM');
  });

  it('rolls a past date forward by one week', () => {
    const from = new Date('2026-12-22T08:00:00');
    const next = nextSessionStart(DATA_STRUCTURES, from);

    expect(next.getTime()).toBeGreaterThan(from.getTime());
    expect(next.getDay()).toBe(1);
    expect(next.getHours()).toBe(13);
  });

  it('keeps a session that is still ahead', () => {
    const from = new Date('2026-12-20T08:00:00');
    const next = nextSessionStart(DATA_STRUCTURES, from);

    expect(next.getDate()).toBe(21);
  });
});
