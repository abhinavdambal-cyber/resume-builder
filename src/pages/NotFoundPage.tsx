import { Link } from 'react-router-dom';
import { useAuth } from '../app/AuthContext';
import { BrandHeader } from '../components/BrandHeader';

export function NotFoundPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-warm-white text-aubergine">
      <BrandHeader />

      <main className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <div className="rounded-xl border border-divider bg-paper p-8 shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight text-aubergine">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-muted-ink">
            The address you opened does not match a ResumeCraft screen.
          </p>
          <div className="mt-6">
            <Link
              to={user ? '/resumes' : '/'}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-aubergine hover:opacity-95"
            >
              {user ? 'Back to My resumes' : 'Back to home'}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
