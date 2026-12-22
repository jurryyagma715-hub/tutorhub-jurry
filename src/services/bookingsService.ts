import { supabase } from '@/lib/supabase';
import type { Booking, BookingStatus } from '@/types/tutoring';
import type { BookingRow } from '@/types/database';

/** Bookings of the signed in student, read from the Supabase `bookings` table. */

export const bookingsQueryKey = ['bookings'] as const;

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    sessionId: row.session_id,
    studentId: row.student_id,
    topic: row.topic,
    bookedAt: row.created_at,
    status: row.status,
    checkedInAt: row.checked_in_at,
  };
}

export async function fetchBookings(userId: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error !== null) {
    throw new Error(`Could not load your bookings. ${error.message}`);
  }

  return (data ?? []).map(toBooking);
}

export type InsertBookingInput = {
  userId: string;
  sessionId: number;
  studentId: string;
  topic: string;
};

export async function insertBooking(input: InsertBookingInput): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: input.userId,
      session_id: input.sessionId,
      student_id: input.studentId,
      topic: input.topic,
      status: 'confirmed',
    })
    .select('*')
    .single();

  if (error !== null) {
    if (error.code === '23505') {
      throw new Error('You already booked this session.');
    }

    if (error.code === '42501') {
      // 42501 is a missing GRANT or a blocked policy. Keep the real reason.
      throw new Error(
        `Your account is not allowed to book this session. ${error.message}`,
      );
    }

    throw new Error(`Could not save the booking. ${error.message}`);
  }

  return toBooking(data);
}

export async function setBookingStatus(
  bookingId: string,
  status: BookingStatus,
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status, checked_in: false, checked_in_at: null })
    .eq('id', bookingId)
    .select('*')
    .single();

  if (error !== null) {
    throw new Error(`Could not update the booking. ${error.message}`);
  }

  return toBooking(data);
}

export async function markCheckedIn(bookingId: string): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true, checked_in_at: new Date().toISOString() })
    .eq('id', bookingId)
    .select('*')
    .single();

  if (error !== null) {
    throw new Error(`Check-in failed. ${error.message}`);
  }

  return toBooking(data);
}
