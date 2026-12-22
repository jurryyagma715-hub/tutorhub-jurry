import type { TutoringSession } from '@/types/tutoring';

/** Session fields needed to compare two sessions in time. */
export type ScheduleSlot = Pick<TutoringSession, 'id' | 'date' | 'startTime' | 'endTime'>;

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** Minutes from midnight for a `HH:MM` or `HH:MM:SS` time string. */
export function minutesFromTime(time: string): number {
  const [hoursPart, minutesPart] = time.split(':');
  const hours = Number.parseInt(hoursPart ?? '', 10);
  const minutes = Number.parseInt(minutesPart ?? '', 10);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
}

/** Minutes from midnight to a 12 hour label, e.g. 810 -> "1:30 PM". */
export function minutesToLabel(minutes: number): string {
  const hours24 = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return `${hours12}:${mins.toString().padStart(2, '0')} ${suffix}`;
}

/** "2026-12-19" -> "Sat, 19 Dec". Returns the raw value when it is not a date. */
export function formatSessionDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  const weekday = WEEKDAY_LABELS[parsed.getDay()] ?? '';
  const month = MONTH_LABELS[parsed.getMonth()] ?? '';

  return `${weekday}, ${parsed.getDate()} ${month}`;
}

export function formatClock(time: string): string {
  return minutesToLabel(minutesFromTime(time));
}

/** e.g. "Sat, 19 Dec · 1:00 PM - 3:00 PM". */
export function formatSessionSchedule(session: ScheduleSlot): string {
  return `${formatSessionDate(session.date)} · ${formatClock(session.startTime)} - ${formatClock(
    session.endTime,
  )}`;
}

export function sessionStart(session: ScheduleSlot): Date {
  return new Date(`${session.date}T${session.startTime}`);
}

export function sessionEnd(session: ScheduleSlot): Date {
  return new Date(`${session.date}T${session.endTime}`);
}

/**
 * The next time this session happens. Sessions repeat weekly, so a date in the
 * past rolls forward by seven days.
 */
export function nextSessionStart(session: ScheduleSlot, from: Date = new Date()): Date {
  const start = sessionStart(session);

  if (Number.isNaN(start.getTime())) {
    return from;
  }

  while (start.getTime() <= from.getTime()) {
    start.setDate(start.getDate() + 7);
  }

  return start;
}

/** True when two time ranges overlap. Ranges that only touch do not overlap. */
export function overlaps(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Finds a booked session that conflicts with the candidate session.
 *
 * Two sessions conflict when they fall on the same date and their time ranges
 * overlap. A session that ends exactly when the other starts is fine.
 * Returns the first conflicting session, or null.
 */
export function hasConflict(
  candidate: ScheduleSlot,
  bookedSessions: readonly ScheduleSlot[],
): TutoringSession | null {
  const candidateStart = minutesFromTime(candidate.startTime);
  const candidateEnd = minutesFromTime(candidate.endTime);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id || booked.date !== candidate.date) {
      continue;
    }

    if (
      overlaps(
        candidateStart,
        candidateEnd,
        minutesFromTime(booked.startTime),
        minutesFromTime(booked.endTime),
      )
    ) {
      // The caller needs the full session, so widen the value when it has it.
      return booked as TutoringSession;
    }
  }

  return null;
}

export function formatCheckInTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleString();
}
