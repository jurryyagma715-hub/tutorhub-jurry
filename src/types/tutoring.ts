export const SESSION_CATEGORIES = [
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
] as const;

export type SessionCategory = (typeof SESSION_CATEGORIES)[number];

/** Category filter used by the Sessions list. "All" shows every category. */
export type CategoryFilter = 'All' | SessionCategory;

export type TutoringSession = {
  /** Stable numeric identifier. Used as the navigation parameter. */
  id: number;
  subject: string;
  tutor: string;
  /** Tutor program and year level, e.g. "BSIT 4". */
  program: string;
  category: SessionCategory;
  /** Readable schedule, e.g. "Sat, 19 Dec · 1:00 PM - 3:00 PM". */
  schedule: string;
  room: string;
  description: string;
  /** Seats still open. */
  seats: number;
  /** True when the session is fully booked. */
  booked: boolean;
  /** Accent color for the subject initial circle. */
  color: string;
  /** Session date as `YYYY-MM-DD`. */
  date: string;
  /** Start time as `HH:MM:SS` in local time. */
  startTime: string;
  /** End time as `HH:MM:SS` in local time. */
  endTime: string;
  /** Room latitude, used by the 200 meter check-in. */
  latitude: number | null;
  /** Room longitude, used by the 200 meter check-in. */
  longitude: number | null;
};

export type BookingStatus = 'confirmed' | 'cancelled';

export type Booking = {
  id: string;
  sessionId: number;
  studentId: string;
  topic: string;
  /** ISO timestamp of when the booking was made. */
  bookedAt: string;
  status: BookingStatus;
  /** ISO timestamp of the on-site check-in, or null when not checked in. */
  checkedInAt: string | null;
};
