import type { ProfileRow } from '@/types/database';
import { AuthError, signIn, signUp } from '@/services/authService';

type MockedClient = {
  auth: {
    signInWithPassword: jest.Mock;
    signUp: jest.Mock;
  };
  from: jest.Mock;
};

const { supabase } = jest.requireMock('@/lib/supabase') as { supabase: MockedClient };

const PROFILE: ProfileRow = {
  id: 'user-1',
  full_name: 'Ana Cruz',
  email: 'ana@ustp.edu.ph',
  avatar_url: null,
  bio: '',
  student_id: '2023123456',
  program: 'BSIT',
  year_level: '4',
  campus: 'USTP Villanueva Campus',
  created_at: '2026-12-14T00:00:00.000Z',
  updated_at: '2026-12-14T00:00:00.000Z',
};

function builder(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};

  for (const method of ['select', 'insert', 'upsert', 'update', 'eq']) {
    chain[method] = jest.fn(() => chain);
  }

  chain.single = jest.fn(async () => result);
  chain.maybeSingle = jest.fn(async () => result);
  chain.then = (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve);

  return chain;
}

beforeEach(() => {
  jest.clearAllMocks();
  supabase.from.mockImplementation(() => builder({ data: PROFILE, error: null }));
});

describe('signIn', () => {
  it('returns the profile of the signed in account', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'ana@ustp.edu.ph', user_metadata: {} }, session: {} },
      error: null,
    });

    const user = await signIn('Ana@ustp.edu.ph', 'secret1');

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'ana@ustp.edu.ph',
      password: 'secret1',
    });
    expect(user).toEqual({
      id: 'user-1',
      email: 'ana@ustp.edu.ph',
      fullName: 'Ana Cruz',
      studentId: '2023123456',
    });
  });

  it('turns a wrong password into a friendly message', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials', code: 'invalid_credentials' },
    });

    await expect(signIn('ana@ustp.edu.ph', 'wrong1')).rejects.toThrow(AuthError);
    await expect(signIn('ana@ustp.edu.ph', 'wrong1')).rejects.toThrow(
      'Email or password is not correct.',
    );
  });
});

describe('signUp', () => {
  it('asks for email confirmation when Supabase returns no session', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: { id: 'user-1' }, session: null },
      error: null,
    });

    const result = await signUp({
      fullName: 'Ana Cruz',
      studentId: '2023123456',
      email: 'ana@ustp.edu.ph',
      password: 'secret1',
    });

    expect(result).toEqual({ requiresEmailConfirmation: true });
  });

  it('reports a duplicate email in plain words', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'User already registered', code: 'user_already_exists' },
    });

    await expect(
      signUp({
        fullName: 'Ana Cruz',
        studentId: '2023123456',
        email: 'ana@ustp.edu.ph',
        password: 'secret1',
      }),
    ).rejects.toThrow('An account already uses this email. Sign in instead.');
  });
});
