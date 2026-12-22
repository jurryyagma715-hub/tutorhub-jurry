import { supabase } from '@/lib/supabase';
import type { ProfileRow, ProfileUpdate } from '@/types/database';

/** Profile data as the screens use it. */
export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bio: string;
  studentId: string;
  program: string;
  yearLevel: string;
  campus: string;
};

/** Name and email from the Supabase Auth account, used to repair a missing row. */
export type ProfileSeed = {
  fullName: string;
  email: string;
  studentId: string;
};

export type ProfilePatch = {
  fullName?: string;
  studentId?: string;
  bio?: string;
  program?: string;
  yearLevel?: string;
  campus?: string;
};

const AVATAR_BUCKET = 'avatars';
const DEFAULT_CAMPUS = 'USTP Villanueva Campus';

export const profileQueryKey = (userId: string) => ['profile', userId] as const;

function toProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    studentId: row.student_id ?? '',
    program: row.program ?? '',
    yearLevel: row.year_level ?? '',
    campus: row.campus.length > 0 ? row.campus : DEFAULT_CAMPUS,
  };
}

function fail(action: string, message: string): Error {
  return new Error(`${action} failed. ${message}`);
}

/**
 * Reads the signed in student's own profile row (RLS limits it to auth.uid()).
 * If the row is missing, it is created from the Auth account data, so the
 * screen shows the real account name and email, never placeholder data.
 */
export async function fetchProfile(userId: string, seed: ProfileSeed): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error !== null) {
    throw fail('Loading your profile', error.message);
  }

  if (data !== null) {
    return toProfile(data);
  }

  const studentId = seed.studentId.trim();

  // The row should exist (see handle_new_user). Repair it from the account.
  const created = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        full_name: seed.fullName.trim(),
        email: seed.email.trim(),
        student_id: studentId.length > 0 ? studentId : null,
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single();

  if (created.error !== null) {
    throw fail('Creating your profile', created.error.message);
  }

  return toProfile(created.data);
}

export async function updateProfile(
  userId: string,
  patch: ProfilePatch,
): Promise<UserProfile> {
  const payload: ProfileUpdate = {};

  if (patch.fullName !== undefined) payload.full_name = patch.fullName.trim();
  if (patch.studentId !== undefined) payload.student_id = patch.studentId.trim();
  if (patch.bio !== undefined) payload.bio = patch.bio.trim();
  if (patch.program !== undefined) payload.program = patch.program.trim();
  if (patch.yearLevel !== undefined) payload.year_level = patch.yearLevel.trim();
  if (patch.campus !== undefined) {
    payload.campus = patch.campus.trim().length > 0 ? patch.campus.trim() : DEFAULT_CAMPUS;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();

  if (error !== null) {
    throw fail('Saving your profile', error.message);
  }

  return toProfile(data);
}

function extensionFor(uri: string): string {
  const match = /\.([a-zA-Z0-9]+)(?:\?|$)/.exec(uri);
  const extension = match?.[1]?.toLowerCase();

  if (extension === 'png' || extension === 'webp' || extension === 'jpg' || extension === 'jpeg') {
    return extension;
  }

  return 'jpg';
}

function contentTypeFor(extension: string): string {
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  return 'image/jpeg';
}

/**
 * Uploads the chosen photo to the `avatars` bucket (one file per student, so it
 * is replaced on change) and stores the public URL in the profile row.
 */
export async function uploadAvatar(userId: string, uri: string): Promise<UserProfile> {
  const extension = extensionFor(uri);
  const path = `${userId}/avatar.${extension}`;

  let bytes: ArrayBuffer;

  try {
    const response = await fetch(uri);
    bytes = await response.arrayBuffer();
  } catch {
    throw new Error('Could not read the photo. Choose the image again.');
  }

  const uploaded = await supabase.storage.from(AVATAR_BUCKET).upload(path, bytes, {
    contentType: contentTypeFor(extension),
    upsert: true,
    cacheControl: '3600',
  });

  if (uploaded.error !== null) {
    throw new Error(`Photo upload failed. ${uploaded.error.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  // The cache buster makes React Native show the new picture at once.
  const avatarUrl = `${publicUrlData.publicUrl}?updated=${Date.now()}`;

  const { data, error } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId)
    .select('*')
    .single();

  if (error !== null) {
    throw fail('Saving the photo', error.message);
  }

  return toProfile(data);
}

/** Removes the stored photo, then clears the URL in the profile row. */
export async function removeAvatar(
  userId: string,
  currentUrl: string | null,
): Promise<UserProfile> {
  if (currentUrl !== null) {
    const path = currentUrl.split(`${AVATAR_BUCKET}/`)[1]?.split('?')[0];

    if (path !== undefined) {
      const removed = await supabase.storage.from(AVATAR_BUCKET).remove([path]);

      if (removed.error !== null) {
        console.warn('TutorHub avatar remove failed', removed.error.message);
      }
    }
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ avatar_url: null })
    .eq('id', userId)
    .select('*')
    .single();

  if (error !== null) {
    throw fail('Removing the photo', error.message);
  }

  return toProfile(data);
}
