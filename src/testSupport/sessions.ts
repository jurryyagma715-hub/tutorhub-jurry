import type { TutoringSession } from '@/types/tutoring';

/**
 * Session fixtures for the unit tests. They mirror the demo rows that
 * `supabase/migrations/0001_init.sql` seeds into the database.
 */

function makeSession(
  id: number,
  subject: string,
  tutor: string,
  category: TutoringSession['category'],
  date: string,
  startTime: string,
  endTime: string,
): TutoringSession {
  return {
    id,
    subject,
    tutor,
    program: 'BSIT 4',
    category,
    schedule: '',
    room: 'IT Lab 1',
    description: 'Test session description.',
    seats: 10,
    booked: false,
    color: '#2563EB',
    date,
    startTime,
    endTime,
    latitude: 8.58342,
    longitude: 125.08355,
  };
}

export const TEST_SESSIONS: readonly TutoringSession[] = [
  makeSession(1, 'Data Structures', 'Ana Cruz', 'Programming', '2026-12-21', '13:00:00', '15:00:00'),
  makeSession(2, 'Calculus 1', 'Miguel Santos', 'Math', '2026-12-22', '09:00:00', '11:00:00'),
  makeSession(3, 'Web Development', 'Lea Ramos', 'Programming', '2026-12-25', '14:00:00', '17:00:00'),
  makeSession(4, 'General Physics', 'Carlo Reyes', 'Science', '2026-12-26', '08:00:00', '10:00:00'),
  makeSession(5, 'Technical Writing', 'Bea Lim', 'Languages', '2026-12-22', '15:00:00', '17:00:00'),
  makeSession(6, 'Accounting Basics', 'Paolo Tan', 'Business', '2026-12-23', '09:00:00', '11:00:00'),
  makeSession(7, 'Discrete Math', 'Nina Flores', 'Math', '2026-12-24', '13:00:00', '15:00:00'),
  makeSession(8, 'Database Systems', 'Ivan Garcia', 'Programming', '2026-12-26', '13:00:00', '16:00:00'),
];

/** Same day and time as session 1 but a different subject. */
export const OVERLAPPING_SESSION: TutoringSession = makeSession(
  9,
  'Algorithms Review',
  'Rico Bautista',
  'Programming',
  '2026-12-21',
  '14:00:00',
  '16:00:00',
);

/** Starts exactly when session 1 ends, so it must not conflict. */
export const ADJACENT_SESSION: TutoringSession = makeSession(
  10,
  'Operating Systems',
  'Mia Torres',
  'Programming',
  '2026-12-21',
  '15:00:00',
  '17:00:00',
);
