import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '@/lib/supabase';
import {
  getCurrentSession,
  loadAuthUser,
  signIn as signInWithSupabase,
  signOut as signOutFromSupabase,
  signUp as signUpWithSupabase,
  type AuthUser,
  type SignUpInput,
  type SignUpResult,
} from '@/services/authService';

type AuthContextValue = {
  user: AuthUser | null;
  /** True while the saved Supabase session is read on app start. */
  isRestoring: boolean;
  /** True while a sign in or sign up request runs. */
  isAuthenticating: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  /** Re-reads the profile row, e.g. after the Profile screen saves changes. */
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Restore the saved session once, then follow Supabase Auth events.
  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const saved = await getCurrentSession();

        if (!active || saved === null) {
          return;
        }

        const restoredUser = await loadAuthUser(saved);

        if (active) {
          setUser(restoredUser);
        }
      } finally {
        if (active) {
          setIsRestoring(false);
        }
      }
    }

    void restore();

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession === null) {
        setUser(null);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setIsAuthenticating(true);

    try {
      setUser(await signInWithSupabase(email, password));
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signUp = useCallback(async (input: SignUpInput): Promise<SignUpResult> => {
    setIsAuthenticating(true);

    try {
      const result = await signUpWithSupabase(input);

      if (!result.requiresEmailConfirmation) {
        const current = await getCurrentSession();

        if (current !== null) {
          setUser(await loadAuthUser(current));
        }
      }

      return result;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutFromSupabase();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const current = await getCurrentSession();
    setUser(current === null ? null : await loadAuthUser(current));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isRestoring,
      isAuthenticating,
      signIn,
      signUp,
      signOut,
      refreshUser,
    }),
    [user, isRestoring, isAuthenticating, signIn, signUp, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Guarded auth hook. Throws when used outside AuthProvider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
