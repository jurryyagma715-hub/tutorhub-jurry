/**
 * Jest setup.
 *
 * - AsyncStorage has no native module under Jest, so the official mock is used.
 * - The Supabase client is replaced by a small fake so tests never touch the
 *   network. Tests can change its behaviour through `jest.requireMock`.
 */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/lib/supabase', () => {
  function createBuilder(result) {
    const builder = {};

    for (const method of [
      'select',
      'insert',
      'update',
      'upsert',
      'delete',
      'eq',
      'order',
      'limit',
      'in',
      'is',
    ]) {
      builder[method] = jest.fn(() => builder);
    }

    builder.single = jest.fn(async () => result);
    builder.maybeSingle = jest.fn(async () => result);
    builder.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);

    return builder;
  }

  const storageBucket = {
    upload: jest.fn(async () => ({ data: { path: 'avatar.jpg' }, error: null })),
    remove: jest.fn(async () => ({ data: [], error: null })),
    getPublicUrl: jest.fn(() => ({
      data: { publicUrl: 'https://example.test/storage/v1/object/public/avatars/avatar.jpg' },
    })),
  };

  return {
    supabaseUrl: 'https://test.supabase.co',
    supabase: {
      auth: {
        getSession: jest.fn(async () => ({ data: { session: null }, error: null })),
        getUser: jest.fn(async () => ({ data: { user: null }, error: null })),
        onAuthStateChange: jest.fn(() => ({
          data: { subscription: { unsubscribe: jest.fn() } },
        })),
        signInWithPassword: jest.fn(async () => ({
          data: { session: null, user: null },
          error: null,
        })),
        signUp: jest.fn(async () => ({ data: { session: null, user: null }, error: null })),
        signOut: jest.fn(async () => ({ error: null })),
      },
      from: jest.fn(() => createBuilder({ data: null, error: null })),
      storage: {
        from: jest.fn(() => storageBucket),
      },
    },
  };
});
