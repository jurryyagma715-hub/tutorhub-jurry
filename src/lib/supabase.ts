import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

import type { Database } from '@/types/database';

/**
 * The one and only Supabase client.
 *
 * Credentials come from Expo public environment variables so they are never
 * written in source code. Import this module everywhere; it is evaluated once,
 * so the app never creates a second client.
 */

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const rawKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const missingVariables = [
  typeof rawUrl === 'string' && rawUrl.trim().length > 0 ? null : 'EXPO_PUBLIC_SUPABASE_URL',
  typeof rawKey === 'string' && rawKey.trim().length > 0
    ? null
    : 'EXPO_PUBLIC_SUPABASE_ANON_KEY',
].filter((name): name is string => name !== null);

if (rawUrl === undefined || rawKey === undefined || missingVariables.length > 0) {
  throw new Error(
    `TutorHub cannot start: ${missingVariables.join(' and ')} is missing. ` +
      'Add it to the .env file in the project folder, then restart Expo with `npx expo start -c`.',
  );
}

export const supabaseUrl = rawUrl.trim();

export const supabase = createClient<Database>(supabaseUrl, rawKey.trim(), {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    headers: { 'x-application-name': 'tutorhub' },
  },
});
