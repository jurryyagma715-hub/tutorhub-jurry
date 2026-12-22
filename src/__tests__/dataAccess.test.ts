/**
 * Query checks for the Supabase data access layer.
 *
 * These tests do not touch the network. They check that every query carries
 * the signed in user id, that a missing profile row is repaired from the real
 * account data, and that a "permission denied" answer is passed to the screen
 * with its original message.
 */

import {
  fetchBookings,
  insertBooking,
} from '@/services/bookingsService';
import { fetchProfile } from '@/services/profileService';
import type { BookingRow, ProfileRow } from '@/types/database';

type QueryResult = {
  data: unknown;
  error: { message: string; code?: string } | null;
};

type Chain = {
  select: jest.Mock;
  insert: jest.Mock;
  update: jest.Mock;
  upsert: jest.Mock;
  eq: jest.Mock;
  order: jest.Mock;
  single: jest.Mock;
  maybeSingle: jest.Mock;
  then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) => unknown;
};

type MockedClient = { from: jest.Mock };

const { supabase } = jest.requireMock('@/lib/supabase') as { supabase: MockedClient };

function makeChain(result: QueryResult): Chain {
  const chain = {
    select: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    upsert: jest.fn(),
    eq: jest.fn(),
    order: jest.fn(),
    single: jest.fn(async () => result),
    maybeSingle: jest.fn(async () => result),
    then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };

  for (const method of ['select', 'insert', 'update', 'upsert', 'eq', 'order'] as const) {
    chain[method].mockImplementation(() => chain);
  }

  return chain;
}

const PROFILE: ProfileRow = {
  id: 'user-1',
  full_name: 'Ana Cruz',
  email: 'ana@ustp.edu.ph',
  avatar_url: null,
  bio: '',
  student_id: '2023123456',
  program: '',
  year_level: '',
  campus: 'USTP Villanueva Campus',
  created_at: '2026-12-14T00:00:00.000Z',
  updated_at: '2026-12-14T00:00:00.000Z',
};

const BOOKING: BookingRow = {
  id: 'booking-1',
  user_id: 'user-1',
  session_id: 3,
  student_id: '2023123456',
  topic: 'Arrays',
  status: 'confirmed',
  checked_in: false,
  checked_in_at: null,
  created_at: '2026-12-14T00:00:00.000Z',
  updated_at: '2026-12-14T00:00:00.000Z',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('fetchProfile', () => {
  it('reads only the signed in user row', async () => {
    const chain = makeChain({ data: PROFILE, error: null });
    supabase.from.mockReturnValue(chain);

    const profile = await fetchProfile('user-1', {
      fullName: 'Ana Cruz',
      email: 'ana@ustp.edu.ph',
      studentId: '2023123456',
    });

    expect(supabase.from).toHaveBeenCalledWith('profiles');
    expect(chain.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(profile.fullName).toBe('Ana Cruz');
    expect(chain.upsert).not.toHaveBeenCalled();
  });

  it('repairs a missing row from the real account data', async () => {
    const chain = makeChain({ data: null, error: null });
    chain.single.mockResolvedValue({ data: { ...PROFILE, bio: '' }, error: null });
    supabase.from.mockReturnValue(chain);

    const profile = await fetchProfile('user-1', {
      fullName: 'Ana Cruz',
      email: 'ana@ustp.edu.ph',
      studentId: '2023123456',
    });

    expect(chain.upsert).toHaveBeenCalledWith(
      {
        id: 'user-1',
        full_name: 'Ana Cruz',
        email: 'ana@ustp.edu.ph',
        student_id: '2023123456',
      },
      { onConflict: 'id' },
    );
    expect(profile.email).toBe('ana@ustp.edu.ph');
  });

  it('shows the permission error instead of a fake profile', async () => {
    const chain = makeChain({
      data: null,
      error: { message: 'permission denied for table profiles', code: '42501' },
    });
    supabase.from.mockReturnValue(chain);

    await expect(
      fetchProfile('user-1', { fullName: '', email: '', studentId: '' }),
    ).rejects.toThrow('permission denied for table profiles');
  });
});

describe('fetchBookings', () => {
  it('asks for the rows of one student only', async () => {
    const chain = makeChain({ data: [BOOKING], error: null });
    supabase.from.mockReturnValue(chain);

    const bookings = await fetchBookings('user-1');

    expect(supabase.from).toHaveBeenCalledWith('bookings');
    expect(chain.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(bookings).toHaveLength(1);
    expect(bookings[0]?.sessionId).toBe(3);
  });
});

describe('insertBooking', () => {
  it('writes the booking for the signed in user', async () => {
    const chain = makeChain({ data: BOOKING, error: null });
    supabase.from.mockReturnValue(chain);

    await insertBooking({
      userId: 'user-1',
      sessionId: 3,
      studentId: '2023123456',
      topic: 'Arrays',
    });

    expect(chain.insert).toHaveBeenCalledWith({
      user_id: 'user-1',
      session_id: 3,
      student_id: '2023123456',
      topic: 'Arrays',
      status: 'confirmed',
    });
  });

  it('keeps the database message when access is denied', async () => {
    const chain = makeChain({
      data: null,
      error: { message: 'permission denied for table bookings', code: '42501' },
    });
    supabase.from.mockReturnValue(chain);

    await expect(
      insertBooking({ userId: 'user-1', sessionId: 3, studentId: '1', topic: 'Arrays' }),
    ).rejects.toThrow('permission denied for table bookings');
  });

  it('reports a duplicate booking in plain words', async () => {
    const chain = makeChain({
      data: null,
      error: { message: 'duplicate key value violates unique constraint', code: '23505' },
    });
    supabase.from.mockReturnValue(chain);

    await expect(
      insertBooking({ userId: 'user-1', sessionId: 3, studentId: '1', topic: 'Arrays' }),
    ).rejects.toThrow('You already booked this session.');
  });
});
