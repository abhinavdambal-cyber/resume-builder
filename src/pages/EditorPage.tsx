import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Download, Save } from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { StatusBanner } from '../components/StatusBanner';
import { ClassicPreview } from '../features/resumes/ClassicPreview';
import {
  createEmptyResumeContent,
  skillsFromInput,
} from '../features/resumes/schemas';
import type { ResumeContent } from '../features/resumes/types';

interface EditorFormValues {
  title: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl: string;
  summary: string;
  skillsText: string;
}

export function EditorPage() {
  const { resumeId } = useParams<{ resumeId?: string }>();
  const [activeMobileTab, setActiveMobileTab] = useState<'edit' | 'preview'>(
    'edit',
  );

  const { register, watch } = useForm<EditorFormValues>({
    defaultValues: {
      title: 'Untitled resume',
      fullName: '',
      email: '',
      phone: '',
      location: '',
      portfolioUrl: '',
      summary: '',
      skillsText: '',
    },
  });

  const values = watch();
  const base = createEmptyResumeContent();
  const previewContent: ResumeContent = {
    ...base,
    personal: {
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      location: values.location,
      portfolioUrl: values.portfolioUrl,
    },
    summary: values.summary,
    skills: skillsFromInput(values.skillsText),
  };

  return (
    <div className="min-h-screen bg-warm-white text-aubergine">
      <BrandHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        <div className="flex flex-col gap-4 border-b border-divider pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Link
              to="/resumes"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted-ink hover:text-aubergine"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>My resumes</span>
            </Link>

            <div className="flex-1">
              <label htmlFor="resume-title" className="sr-only">
                Resume title
              </label>
              <input
                id="resume-title"
                type="text"
                {...register('title')}
                className="min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-lg font-semibold text-aubergine sm:w-72"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              role="status"
              className="text-sm font-medium text-muted-ink"
            >
              {resumeId ? `Draft (${resumeId})` : 'Unsaved draft'}
            </span>
            <button
              type="button"
              disabled
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-aubergine disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span>Save draft</span>
            </button>
            <button
              type="button"
              disabled
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-medium text-aubergine disabled:opacity-60"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        <StatusBanner variant="info" className="mt-5">
          Phase 0 editor scaffold. Five core sections, live Classic preview,
          explicit Save draft, and React PDF export wire up in Phases 3–4.
        </StatusBanner>

        <div
          role="tablist"
          aria-label="Editor view"
          className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-divider bg-paper p-1 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMobileTab === 'edit'}
            onClick={() => setActiveMobileTab('edit')}
            className={`min-h-[44px] rounded-lg text-sm font-semibold ${
              activeMobileTab === 'edit'
                ? 'bg-coral text-aubergine'
                : 'text-muted-ink hover:text-aubergine'
            }`}
          >
            Edit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMobileTab === 'preview'}
            onClick={() => setActiveMobileTab('preview')}
            className={`min-h-[44px] rounded-lg text-sm font-semibold ${
              activeMobileTab === 'preview'
                ? 'bg-coral text-aubergine'
                : 'text-muted-ink hover:text-aubergine'
            }`}
          >
            Preview
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section
            aria-label="Resume sections"
            className={`space-y-5 lg:col-span-6 ${
              activeMobileTab === 'preview' ? 'hidden lg:block' : ''
            }`}
          >
            <div className="rounded-xl border border-divider bg-paper p-5">
              <h2 className="text-lg font-semibold text-aubergine">
                Personal information
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="personal-full-name"
                    className="block text-sm font-medium text-aubergine"
                  >
                    Full name
                  </label>
                  <input
                    id="personal-full-name"
                    type="text"
                    {...register('fullName')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                </div>
                <div>
                  <label
                    htmlFor="personal-email"
                    className="block text-sm font-medium text-aubergine"
                  >
                    Contact email
                  </label>
                  <input
                    id="personal-email"
                    type="email"
                    {...register('email')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                </div>
                <div>
                  <label
                    htmlFor="personal-phone"
                    className="block text-sm font-medium text-aubergine"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="personal-phone"
                    type="tel"
                    {...register('phone')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-divider bg-paper p-5">
              <label
                htmlFor="summary"
                className="block text-lg font-semibold text-aubergine"
              >
                Professional summary
              </label>
              <textarea
                id="summary"
                rows={3}
                {...register('summary')}
                className="mt-3 block w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
              />
            </div>

            <div className="rounded-xl border border-divider bg-paper p-5">
              <label
                htmlFor="skills"
                className="block text-lg font-semibold text-aubergine"
              >
                Skills
              </label>
              <p className="mt-1 text-sm text-muted-ink">
                Comma-separated skill names
              </p>
              <input
                id="skills"
                type="text"
                placeholder="TypeScript, React, PostgreSQL"
                {...register('skillsText')}
                className="mt-3 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
              />
            </div>
          </section>

          <section
            aria-label="Live preview"
            className={`lg:col-span-6 ${
              activeMobileTab === 'edit' ? 'hidden lg:block' : ''
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-wide text-muted-ink uppercase">
                Live preview
              </h2>
              <span className="rounded-md border border-divider bg-paper px-2.5 py-1 text-xs font-medium text-aubergine">
                Template: Classic
              </span>
            </div>
            <div className="shadow-sm">
              <ClassicPreview content={previewContent} />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
