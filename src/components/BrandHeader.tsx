import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../app/AuthContext';

interface BrandHeaderProps {
  theme?: 'dark' | 'light';
}

export function BrandHeader({ theme = 'light' }: BrandHeaderProps) {
  const { user, isSigningOut, signOut } = useAuth();
  const isDark = theme === 'dark';

  return (
    <header
      className={
        isDark
          ? 'border-b border-warm-white/15 bg-aubergine text-warm-white'
          : 'border-b border-divider bg-paper text-aubergine'
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Link
          to={user ? '/resumes' : '/'}
          className="font-display text-2xl font-bold tracking-tight"
        >
          ResumeCraft
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/resumes"
                className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium ${
                  isDark
                    ? 'text-warm-white hover:bg-warm-white/10'
                    : 'text-aubergine hover:bg-warm-white'
                }`}
              >
                My resumes
              </Link>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => void signOut()}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-60 ${
                  isDark
                    ? 'border-warm-white/30 text-warm-white hover:bg-warm-white/10'
                    : 'border-control-border text-aubergine hover:bg-warm-white'
                }`}
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-medium ${
                  isDark
                    ? 'text-warm-white hover:bg-warm-white/10'
                    : 'text-aubergine hover:bg-warm-white'
                }`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-coral px-4 text-sm font-semibold text-aubergine hover:opacity-95"
              >
                Create a resume
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
