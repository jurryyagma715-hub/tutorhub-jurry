import type { Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { ProfileRow } from '@/types/database';

/**
 * Supabase Authentication.
 *
 * Every account and session here is real Supabase Auth data. The screens only
 * call this module, so the rest of the app does not know how the session is
 * stored (AsyncStorage, handled by the shared client).
 */

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  studentId: string;
};

export type SignUpInput = {
  fullName: string;
  studentId: string;
  email: string;
  password: string;
};

export type SignUpResult = {
  /** True when Supabase asks the student to confirm the email first. */
  requiresEmailConfirmation: boolean;
};

/** A readable error for the student. The original message goes to the console. */
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

const NETWORK_ERROR = 'Cannot reach TutorHub servers. Check your internet connection and try again.';

function mapAuthError(message: string, code: string | undefined): string {
  const lower = message.toLowerCase();

  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return 'Email or password is not correct.';
  }

  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return 'Confirm your email first. Open the link we sent, then sign in.';
  }

  if (code === 'user_already_exists' || lower.includes('already registered')) {
    return 'An account already uses this email. Sign in instead.';
  }

  if (code === 'weak_password' || lower.includes('password should be at least')) {
    return 'That password is too weak. Use at least 6 characters.';
  }

  if (code === 'over_email_send_rate_limit' || lower.includes('rate limit')) {
    return 'Too many tries. Wait a minute and try again.';
  }

  if (lower.includes('network request failed') || lower.includes('fetch')) {
    return NETWORK_ERROR;
  }

  return message;
}

function toAuthUser(profile: ProfileRow): AuthUser {
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    studentId: profile.student_id ?? '',
  };
}

/** Fallback used when the profile row cannot be read. */
function fromSessionUser(user: User): AuthUser {
  const metadata: Record<string, unknown> = user.user_metadata ?? {};
  const fullName = metadata.full_name;
  const studentId = metadata.student_id;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: typeof fullName === 'string' ? fullName : '',
    studentId: typeof studentId === 'string' ? studentId : '',
  };
}

/**
 * Reads the profile row for a signed in user. The database trigger creates the
 * row at sign up; this also repairs a missing row from the account metadata.
 */
export async function ensureProfile(user: User): Promise<AuthUser> {
  const existing = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existing.error !== null) {
    throw new AuthError(`Could not load your profile. ${mapAuthError(existing.error.message, existing.error.code)}`);
  }

  if (existing.data !== null) {
    return toAuthUser(existing.data);
  }

  const fallback = fromSessionUser(user);
  const inserted = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        full_name: fallback.fullName,
        email: fallback.email,
        student_id: fallback.studentId.length > 0 ? fallback.studentId : null,
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single();

  if (inserted.error !== null) {
    throw new AuthError(
      `Your account works, but the profile row is missing. ${mapAuthError(
        inserted.error.message,
        inserted.error.code,
      )}`,
    );
  }

  return toAuthUser(inserted.data);
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error !== null) {
    throw new AuthError(mapAuthError(error.message, error.code));
  }

  if (data.user === null) {
    throw new AuthError('Sign in did not return an account. Try again.');
  }

  return ensureProfile(data.user);
}

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  const fullName = input.fullName.trim();
  const studentId = input.studentId.trim();
  const email = input.email.trim().toLowerCase();

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: { full_name: fullName, student_id: studentId },
    },
  });

  if (error !== null) {
    throw new AuthError(mapAuthError(error.message, error.code));
  }

  if (data.user === null) {
    throw new AuthError('Could not create the account. Try again.');
  }

  if (data.session === null) {
    // Email confirmation is switched on for this project, so there is no
    // session yet. The database trigger saved the profile from the metadata.
    return { requiresEmailConfirmation: true };
  }

  // Keep the profile identical to the form, even if the trigger is not installed.
  const saved = await supabase
    .from('profiles')
    .upsert(
      { id: data.user.id, full_name: fullName, email, student_id: studentId },
      { onConflict: 'id' },
    );

  if (saved.error !== null) {
    console.warn('TutorHub profile upsert failed', saved.error.message);
  }

  return { requiresEmailConfirmation: false };
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error !== null) {
    throw new AuthError(mapAuthError(error.message, error.code));
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error !== null) {
    console.warn('TutorHub session restore failed', error.message);
    return null;
  }

  return data.session;
}

/** Reads the profile for a restored session, with a safe fallback. */
export async function loadAuthUser(session: Session): Promise<AuthUser> {
  try {
    return await ensureProfile(session.user);
  } catch (error) {
    console.warn(
      'TutorHub profile load fell back to account metadata',
      error instanceof Error ? error.message : error,
    );
    return fromSessionUser(session.user);
  }
}
