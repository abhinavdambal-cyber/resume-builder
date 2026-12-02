import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, X } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { BrandHeader } from '../components/BrandHeader';
import { ClassicPreview } from '../features/resumes/ClassicPreview';
import {
  SAMPLE_RESUME_CONTENT,
  SAMPLE_RESUME_TITLE,
} from '../features/resumes/sample';

export function LandingPage() {
  const { user } = useAuth();
  const [isSampleOpen, setIsSampleOpen] = useState(false);
  const sampleTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeSampleRef = useRef<HTMLButtonElement | null>(null);
  const wasSampleOpenRef = useRef(false);
  const sampleTitleId = useId();

  useEffect(() => {
    if (isSampleOpen) {
      wasSampleOpenRef.current = true;
      closeSampleRef.current?.focus();
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsSampleOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasSampleOpenRef.current) {
      wasSampleOpenRef.current = false;
      sampleTriggerRef.current?.focus();
    }
    return undefined;
  }, [isSampleOpen]);

  return (
    <div className="min-h-screen bg-aubergine text-warm-white">
      <BrandHeader theme="dark" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6 lg:pt-4">
            <h1 className="font-display text-[40px] leading-[1.06] font-bold tracking-tight text-warm-white sm:text-[48px] lg:text-[72px]">
              Turn coursework and projects into a clear resume.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-warm-white/85 sm:text-lg">
              Build tailored resume versions in one focused workspace, see edits
              in a live Classic layout, save private drafts, and download a
              selectable-text A4 PDF.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                to={user ? '/resumes/new' : '/register'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-coral px-6 py-3 text-base font-semibold text-aubergine hover:opacity-95"
              >
                <span>Create a resume</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>

              <button
                ref={sampleTriggerRef}
                type="button"
                onClick={() => setIsSampleOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-warm-white/35 bg-transparent px-5 py-3 text-base font-medium text-warm-white hover:bg-warm-white/10"
              >
                <Eye aria-hidden="true" className="h-4 w-4" />
                <span>See a sample</span>
              </button>
            </div>
          </div>

          <section
            id="sample-resume"
            aria-label="Sample student resume"
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-coral p-4 sm:p-6">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold tracking-wide text-aubergine uppercase">
                <span>Public sample · {SAMPLE_RESUME_TITLE}</span>
                <span>Classic A4</span>
              </div>
              <div className="shadow-2xl">
                <ClassicPreview content={SAMPLE_RESUME_CONTENT} compact />
              </div>
            </div>
          </section>
        </div>
      </main>

      {isSampleOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-aubergine/80 p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsSampleOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={sampleTitleId}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-divider bg-warm-white p-4 text-aubergine shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 id={sampleTitleId} className="text-xl font-semibold">
                  Sample resume: {SAMPLE_RESUME_TITLE}
                </h2>
                <p className="text-sm text-muted-ink">
                  Fictional student example using the Classic single-column template.
                </p>
              </div>
              <button
                ref={closeSampleRef}
                type="button"
                onClick={() => setIsSampleOpen(false)}
                aria-label="Close sample preview"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-control-border bg-paper text-aubergine hover:bg-warm-white"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="shadow-lg">
              <ClassicPreview content={SAMPLE_RESUME_CONTENT} />
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsSampleOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-medium text-aubergine hover:bg-warm-white"
              >
                Close
              </button>
              <Link
                to={user ? '/resumes/new' : '/register'}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-coral px-5 py-2 text-sm font-semibold text-aubergine hover:opacity-95"
              >
                Create a resume
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
