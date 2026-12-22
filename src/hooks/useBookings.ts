import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useAuth } from '@/data/auth';
import {
  fetchBookings,
  bookingsQueryKey,
  insertBooking,
  markCheckedIn,
  setBookingStatus,
} from '@/services/bookingsService';
import { fetchSessions, sessionsQueryKey } from '@/services/sessionsService';
import { setReminderId, takeReminderId } from '@/services/reminderStore';
import type { Booking, TutoringSession } from '@/types/tutoring';
import { cancelSessionReminder, scheduleSessionReminder } from '@/utils/notifications';
import { hasConflict } from '@/utils/schedule';

export function useBookingsQuery() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: [...bookingsQueryKey, userId ?? 'anonymous'],
    queryFn: () => fetchBookings(userId ?? ''),
    enabled: userId !== undefined,
  });
}

export function useConfirmedBooking(sessionId: number) {
  const query = useBookingsQuery();
  const booking = query.data?.find(
    (item) => item.sessionId === sessionId && item.status === 'confirmed',
  );

  return { ...query, booking };
}

export type CreateBookingInput = {
  session: TutoringSession;
  topic: string;
  studentId?: string;
};

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; message: string };

/**
 * Creates a booking: checks for a schedule clash and a duplicate first, then
 * inserts the row in Supabase and sets the local reminder.
 */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userId = user?.id;
  const profileStudentId = user?.studentId ?? '';

  const mutation = useMutation({
    mutationFn: async (input: CreateBookingInput): Promise<CreateBookingResult> => {
      if (userId === undefined) {
        return { ok: false, message: 'Sign in again to book a session.' };
      }

      if (input.session.booked) {
        return {
          ok: false,
          message: 'This session is full. Choose another session or ask the tutor for a new slot.',
        };
      }

      const [existing, sessions] = await Promise.all([
        fetchBookings(userId),
        fetchSessions(),
      ]);

      const alreadyBooked = existing.some(
        (item) => item.sessionId === input.session.id && item.status === 'confirmed',
      );

      if (alreadyBooked) {
        return { ok: false, message: 'You already booked this session.' };
      }

      const bookedSessions = existing
        .filter((item) => item.status === 'confirmed')
        .map((item) => sessions.find((session) => session.id === item.sessionId))
        .filter((session): session is TutoringSession => session !== undefined);

      const conflict = hasConflict(input.session, bookedSessions);

      if (conflict !== null) {
        return {
          ok: false,
          message: `This time clashes with ${conflict.subject} (${conflict.schedule}). Cancel that booking first.`,
        };
      }

      const booking = await insertBooking({
        userId,
        sessionId: input.session.id,
        studentId: input.studentId ?? profileStudentId,
        topic: input.topic,
      });

      const reminderId = await scheduleSessionReminder(input.session);

      if (reminderId !== null) {
        await setReminderId(booking.id, reminderId);
      }

      return { ok: true, booking };
    },
    onSuccess: (result) => {
      if (!result.ok) {
        return;
      }

      void queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
      void queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
    },
  });

  return mutation;
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (booking: Booking) => {
      const reminderId = await takeReminderId(booking.id);
      await cancelSessionReminder(reminderId);
      return setBookingStatus(booking.id, 'cancelled');
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
      void queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (booking: Booking) => markCheckedIn(booking.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });
}

/** Returns true when a session can be booked without a schedule clash. */
export function useHasConflict() {
  const { data: bookings } = useBookingsQuery();

  return useCallback(
    (session: TutoringSession, sessions: readonly TutoringSession[]) => {
      const booked = (bookings ?? [])
        .filter((item) => item.status === 'confirmed')
        .map((item) => sessions.find((candidate) => candidate.id === item.sessionId))
        .filter((candidate): candidate is TutoringSession => candidate !== undefined);

      return hasConflict(session, booked);
    },
    [bookings],
  );
}
