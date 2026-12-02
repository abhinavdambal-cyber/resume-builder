import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { StatusBanner } from '../components/StatusBanner';

export function DashboardPage() {
  return (
    <div className="min-h-screen bg-warm-white text-aubergine">
      <BrandHeader />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-aubergine sm:text-3xl">
              My resumes
            </h1>
            <p className="mt-1 text-sm text-muted-ink">
              Keep tailored resume versions for each internship or role.
            </p>
          </div>

          <Link
            to="/resumes/new"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-aubergine hover:opacity-95"
          >
            <FilePlus2 aria-hidden="true" className="h-4 w-4" />
            <span>New resume</span>
          </Link>
        </div>

        <StatusBanner variant="info" className="mt-6">
          Phase 0 starter scaffold. Dashboard listing and delete confirmation
          will connect to <code className="font-mono text-xs">public.resumes</code>{' '}
          in Phase 2.
        </StatusBanner>

        <section
          aria-label="Resume list"
          className="mt-8 rounded-xl border border-divider bg-paper p-8 text-center"
        >
          <p className="text-base font-medium text-aubergine">
            No saved resumes yet
          </p>
          <p className="mt-1 text-sm text-muted-ink">
            Create your first draft to begin editing.
          </p>
          <div className="mt-5">
            <Link
              to="/resumes/new"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-aubergine hover:opacity-95"
            >
              New resume
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
