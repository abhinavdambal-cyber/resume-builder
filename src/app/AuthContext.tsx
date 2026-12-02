import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isInitializing: boolean;
  isSigningOut: boolean;
  isConfigured: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readAuthCallbackError(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(
    window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash,
  );

  const errorDescription =
    searchParams.get('error_description') ??
    hashParams.get('error_description');

  if (!errorDescription) {
    return null;
  }

  return errorDescription.replace(/\+/g, ' ');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(
    isSupabaseConfigured,
  );
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(() =>
    readAuthCallbackError(),
  );

  useEffect(() => {
    if (!supabase) {
      setIsInitializing(false);
      return undefined;
    }

    let isMounted = true;

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setSession(null);
          setAuthNotice(
            'Your previous session expired or could not be restored. Please log in again.',
          );
        } else {
          setSession(data.session ?? null);
        }
        setIsInitializing(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setSession(null);
        setAuthNotice(
          'Your session could not be restored. Please log in again.',
        );
        setIsInitializing(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      setIsInitializing(false);

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setAuthNotice(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } finally {
      setSession(null);
      setIsSigningOut(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isInitializing,
      isSigningOut,
      isConfigured: isSupabaseConfigured,
      authNotice,
      clearAuthNotice,
      signOut,
    }),
    [
      session,
      isInitializing,
      isSigningOut,
      authNotice,
      clearAuthNotice,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
