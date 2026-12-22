import { supabase } from '@/lib/supabase';
import {
  SESSION_CATEGORIES,
  type SessionCategory,
  type TutoringSession,
} from '@/types/tutoring';
import type { SessionRow } from '@/types/database';
import { formatSessionSchedule } from '@/utils/schedule';

/** Session catalogue, read from the Supabase `sessions` table. */

function toCategory(value: string): SessionCategory {
  return SESSION_CATEGORIES.find((category) => category === value) ?? 'Programming';
}

export function toSession(row: SessionRow): TutoringSession {
  const session: TutoringSession = {
    id: row.id,
    subject: row.subject,
    tutor: row.tutor_name,
    program: row.tutor_program ?? '',
    category: toCategory(row.category),
    schedule: '',
    room: row.location,
    description: row.description,
    seats: Math.max(row.capacity - row.booked_count, 0),
    booked: row.is_full,
    color: row.color,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    latitude: row.latitude,
    longitude: row.longitude,
  };

  return { ...session, schedule: formatSessionSchedule(session) };
}

export async function fetchSessions(): Promise<TutoringSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error !== null) {
    throw new Error(`Could not load tutoring sessions. ${error.message}`);
  }

  return (data ?? []).map(toSession);
}

export async function fetchSessionById(sessionId: number): Promise<TutoringSession> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();

  if (error !== null) {
    throw new Error(`Could not load this session. ${error.message}`);
  }

  if (data === null) {
    throw new Error('This tutoring session is no longer available.');
  }

  return toSession(data);
}

export const sessionsQueryKey = ['sessions'] as const;
