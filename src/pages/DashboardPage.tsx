import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBanner } from '../components/StatusBanner';
import {
  deleteResumeById,
  listResumes,
} from '../features/resumes/resumesApi';
import type { ResumeSummary } from '../features/resumes/types';

function formatUpdatedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Recently updated';
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function DashboardPage() {
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<ResumeSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    const result = await listResumes();
    if (result.ok) {
      setResumes(result.data);
    } else {
      setLoadError(result.message);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void fetchResumes();
  }, [fetchResumes]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) {
      return;
    }

    const target = deleteTarget;
    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteResumeById(target.id);
    if (result.ok) {
      setResumes((prev) => prev.filter((item) => item.id !== result.data.id));
      setDeleteTarget(null);
      setStatusNotice(`Deleted "${target.title}".`);
      setIsDeleting(false);
      return;
    }

    if (result.code === 'unavailable') {
      // Refresh dashboard before reporting if the row was already removed.
      const refreshed = await listResumes();
      if (refreshed.ok) {
        setResumes(refreshed.data);
        const stillExists = refreshed.data.some((item) => item.id === target.id);
        if (!stillExists) {
          setDeleteTarget(null);
          setStatusNotice(`"${target.title}" is no longer in your resumes.`);
          setIsDeleting(false);
          return;
        }
      }
    }

    setDeleteError(result.message);
    setIsDeleting(false);
  };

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

        {statusNotice ? (
          <StatusBanner variant="success" className="mt-6">
            {statusNotice}
          </StatusBanner>
        ) : null}

        {isLoading ? (
          <section
            aria-label="Loading resumes"
            className="mt-8 rounded-xl border border-divider bg-paper p-8 text-center"
          >
            <p role="status" className="text-sm font-medium text-muted-ink">
              Loading your resumes…
            </p>
          </section>
        ) : loadError ? (
          <StatusBanner
            variant="error"
            className="mt-8"
            action={
              <button
                type="button"
                onClick={() => void fetchResumes()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-semibold text-aubergine hover:bg-warm-white"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                <span>Retry</span>
              </button>
            }
          >
            {loadError}
          </StatusBanner>
        ) : resumes.length === 0 ? (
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
        ) : (
          <section aria-label="Resume list" className="mt-8">
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {resumes.map((resume) => (
                <li
                  key={resume.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-divider bg-paper p-5 shadow-xs"
                >
                  <div>
                    <h2 className="text-lg font-semibold text-aubergine">
                      {resume.title}
                    </h2>
                    <p className="mt-1 text-sm text-muted-ink">
                      Updated {formatUpdatedAt(resume.updated_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-divider pt-4">
                    <Link
                      to={`/resumes/${resume.id}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-aubergine hover:opacity-95"
                    >
                      <Pencil aria-hidden="true" className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setStatusNotice(null);
                        setDeleteTarget(resume);
                      }}
                      aria-label={`Delete ${resume.title}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-medium text-error hover:bg-warm-white"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete resume?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This removes the saved resume permanently.`
            : ''
        }
        confirmLabel="Delete resume"
        cancelLabel="Cancel"
        isDestructive
        isPending={isDeleting}
        errorMessage={deleteError}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteError(null);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
