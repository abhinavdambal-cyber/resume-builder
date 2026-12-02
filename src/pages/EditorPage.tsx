import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBanner } from '../components/StatusBanner';
import { ClassicPreview } from '../features/resumes/ClassicPreview';
import { ModernPreview } from '../features/resumes/ModernPreview';
import { downloadClassicPdf } from '../features/resumes/ClassicPdfDocument';
import {
  getResumeById,
  saveResumeDraft,
} from '../features/resumes/resumesApi';
import {
  createEmptyResumeContent,
  exportResumeSchema,
  skillsFromInput,
  skillsToInput,
} from '../features/resumes/schemas';
import type {
  CertificationEntry,
  EducationEntry,
  ProjectEntry,
  ResumeContent,
  ResumeTemplate,
  WorkExperienceEntry,
} from '../features/resumes/types';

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

interface ExportFieldErrors {
  fullName?: string;
  email?: string;
  portfolioUrl?: string;
}

const DEFAULT_FORM_VALUES: EditorFormValues = {
  title: 'Untitled resume',
  fullName: '',
  email: '',
  phone: '',
  location: '',
  portfolioUrl: '',
  summary: '',
  skillsText: '',
};

function toFormValues(title: string, content: ResumeContent): EditorFormValues {
  return {
    title,
    fullName: content.personal.fullName,
    email: content.personal.email,
    phone: content.personal.phone,
    location: content.personal.location,
    portfolioUrl: content.personal.portfolioUrl,
    summary: content.summary,
    skillsText: skillsToInput(content.skills),
  };
}

function toResumeContent(
  values: EditorFormValues,
  education: EducationEntry[],
  projects: ProjectEntry[],
  workExperience: WorkExperienceEntry[],
  certifications: CertificationEntry[],
): ResumeContent {
  return {
    personal: {
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      location: values.location,
      portfolioUrl: values.portfolioUrl,
    },
    summary: values.summary,
    education,
    skills: skillsFromInput(values.skillsText),
    projects,
    workExperience,
    certifications,
  };
}

function serializeDraft(
  title: string,
  template: ResumeTemplate,
  content: ResumeContent,
): string {
  return JSON.stringify({
    title: title.trim() || 'Untitled resume',
    template,
    content,
  });
}

export function EditorPage() {
  const { resumeId } = useParams<{ resumeId?: string }>();
  const navigate = useNavigate();

  const [draftId, setDraftId] = useState<string>(
    () => resumeId ?? crypto.randomUUID(),
  );
  const [isPersisted, setIsPersisted] = useState<boolean>(Boolean(resumeId));
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(resumeId));
  const [loadStatus, setLoadStatus] = useState<
    'idle' | 'unavailable' | 'retryable_error'
  >('idle');
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);

  const [selectedTemplate, setSelectedTemplate] =
    useState<ResumeTemplate>('classic');
  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [projects, setProjects] = useState<ProjectEntry[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>(
    [],
  );
  const [certifications, setCertifications] = useState<CertificationEntry[]>(
    [],
  );
  const [isEducationOpen, setIsEducationOpen] = useState(true);
  const [isProjectsOpen, setIsProjectsOpen] = useState(true);
  const [isWorkOpen, setIsWorkOpen] = useState(true);
  const [isCertsOpen, setIsCertsOpen] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasSavedOnce, setHasSavedOnce] = useState<boolean>(Boolean(resumeId));

  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportFieldErrors, setExportFieldErrors] = useState<ExportFieldErrors>(
    {},
  );

  const [activeMobileTab, setActiveMobileTab] = useState<'edit' | 'preview'>(
    'edit',
  );

  const justSavedNewIdRef = useRef<string | null>(null);
  const allowNextNavigationRef = useRef(false);
  const educationSectionId = useId();
  const projectsSectionId = useId();
  const workSectionId = useId();
  const certsSectionId = useId();

  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    serializeDraft(
      DEFAULT_FORM_VALUES.title,
      'classic',
      createEmptyResumeContent(),
    ),
  );

  const { register, watch, reset, getValues, setFocus } =
    useForm<EditorFormValues>({
      defaultValues: DEFAULT_FORM_VALUES,
    });

  const loadExistingResume = useCallback(
    async (idToLoad: string) => {
      setIsLoading(true);
      setLoadStatus('idle');
      setLoadErrorMessage(null);
      setSaveError(null);
      setExportError(null);
      setExportFieldErrors({});

      const result = await getResumeById(idToLoad);
      if (result.ok) {
        const nextValues = toFormValues(result.data.title, result.data.content);
        setDraftId(result.data.id);
        setIsPersisted(true);
        setHasSavedOnce(true);
        setSelectedTemplate(result.data.template);
        setEducation(result.data.content.education);
        setProjects(result.data.content.projects);
        setWorkExperience(result.data.content.workExperience);
        setCertifications(result.data.content.certifications);
        reset(nextValues);
        setSavedSnapshot(
          serializeDraft(
            result.data.title,
            result.data.template,
            result.data.content,
          ),
        );
        setIsLoading(false);
        return;
      }

      setLoadStatus(
        result.code === 'unavailable' ? 'unavailable' : 'retryable_error',
      );
      setLoadErrorMessage(result.message);
      setIsLoading(false);
    },
    [reset],
  );

  useEffect(() => {
    if (!resumeId) {
      const freshId = crypto.randomUUID();
      setDraftId(freshId);
      setIsPersisted(false);
      setHasSavedOnce(false);
      setIsLoading(false);
      setLoadStatus('idle');
      setLoadErrorMessage(null);
      setSaveError(null);
      setExportError(null);
      setExportFieldErrors({});
      setSelectedTemplate('classic');
      setEducation([]);
      setProjects([]);
      setWorkExperience([]);
      setCertifications([]);
      reset(DEFAULT_FORM_VALUES);
      setSavedSnapshot(
        serializeDraft(
          DEFAULT_FORM_VALUES.title,
          'classic',
          createEmptyResumeContent(),
        ),
      );
      return;
    }

    if (justSavedNewIdRef.current === resumeId) {
      justSavedNewIdRef.current = null;
      allowNextNavigationRef.current = false;
      return;
    }

    void loadExistingResume(resumeId);
  }, [resumeId, loadExistingResume, reset]);

  const values = watch();
  const previewContent = toResumeContent(
    values,
    education,
    projects,
    workExperience,
    certifications,
  );
  const currentSnapshot = serializeDraft(
    values.title,
    selectedTemplate,
    previewContent,
  );

  const hasUnsavedChanges =
    !isLoading && loadStatus === 'idle' && currentSnapshot !== savedSnapshot;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges &&
      !allowNextNavigationRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return undefined;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  const handleSaveDraft = async () => {
    if (isSaving || isLoading || loadStatus !== 'idle') {
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    const formValues = getValues();
    const contentToSave = toResumeContent(
      formValues,
      education,
      projects,
      workExperience,
      certifications,
    );
    const titleToSave = formValues.title.trim() || 'Untitled resume';
    const sentSnapshot = serializeDraft(
      titleToSave,
      selectedTemplate,
      contentToSave,
    );

    const result = await saveResumeDraft({
      id: draftId,
      isExisting: isPersisted,
      title: titleToSave,
      template: selectedTemplate,
      content: contentToSave,
    });

    if (result.ok) {
      setSavedSnapshot(sentSnapshot);
      setHasSavedOnce(true);

      if (!isPersisted) {
        setIsPersisted(true);
        justSavedNewIdRef.current = result.data.id;
        allowNextNavigationRef.current = true;
        navigate(`/resumes/${result.data.id}`, { replace: true });
      }

      setIsSaving(false);
      return;
    }

    setSaveError(result.message);
    setIsSaving(false);
  };

  const handleDownloadPdf = async () => {
    if (isExporting || isLoading || loadStatus !== 'idle') {
      return;
    }

    setExportError(null);
    const formValues = getValues();
    const contentSnapshot = toResumeContent(
      formValues,
      education,
      projects,
      workExperience,
      certifications,
    );
    const validation = exportResumeSchema.safeParse({
      personal: contentSnapshot.personal,
    });

    if (!validation.success) {
      const nextErrors: ExportFieldErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[1];
        if (field === 'fullName' && !nextErrors.fullName) {
          nextErrors.fullName = issue.message;
        } else if (field === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        } else if (field === 'portfolioUrl' && !nextErrors.portfolioUrl) {
          nextErrors.portfolioUrl = issue.message;
        }
      }
      setExportFieldErrors(nextErrors);
      setActiveMobileTab('edit');

      const firstInvalidField: keyof EditorFormValues = nextErrors.fullName
        ? 'fullName'
        : nextErrors.email
          ? 'email'
          : 'portfolioUrl';
      window.setTimeout(() => {
        setFocus(firstInvalidField);
      }, 0);
      return;
    }

    setExportFieldErrors({});
    setIsExporting(true);
    try {
      await downloadClassicPdf(
        formValues.title || 'Untitled resume',
        contentSnapshot,
        selectedTemplate,
      );
    } catch {
      setExportError(
        'Could not generate the PDF. Your draft is intact—please try again.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleAddEducation = () => {
    setIsEducationOpen(true);
    setEducation((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        institution: '',
        degree: '',
        graduationYear: '',
      },
    ]);
  };

  const handleUpdateEducation = (
    id: string,
    field: keyof Omit<EducationEntry, 'id'>,
    value: string,
  ) => {
    setEducation((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry,
      ),
    );
  };

  const handleRemoveEducation = (id: string) => {
    setEducation((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleAddProject = () => {
    setIsProjectsOpen(true);
    setProjects((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: '',
        description: '',
        url: '',
      },
    ]);
  };

  const handleUpdateProject = (
    id: string,
    field: keyof Omit<ProjectEntry, 'id'>,
    value: string,
  ) => {
    setProjects((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry,
      ),
    );
  };

  const handleRemoveProject = (id: string) => {
    setProjects((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleAddWork = () => {
    setIsWorkOpen(true);
    setWorkExperience((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        organization: '',
        role: '',
        dates: '',
        description: '',
      },
    ]);
  };

  const handleUpdateWork = (
    id: string,
    field: keyof Omit<WorkExperienceEntry, 'id'>,
    value: string,
  ) => {
    setWorkExperience((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry,
      ),
    );
  };

  const handleRemoveWork = (id: string) => {
    setWorkExperience((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleAddCert = () => {
    setIsCertsOpen(true);
    setCertifications((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: '',
        issuer: '',
        year: '',
        url: '',
      },
    ]);
  };

  const handleUpdateCert = (
    id: string,
    field: keyof Omit<CertificationEntry, 'id'>,
    value: string,
  ) => {
    setCertifications((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry,
      ),
    );
  };

  const handleRemoveCert = (id: string) => {
    setCertifications((prev) => prev.filter((entry) => entry.id !== id));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-white text-aubergine">
        <BrandHeader />
        <main className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-8">
          <p role="status" className="text-base font-medium text-muted-ink">
            Loading resume…
          </p>
        </main>
      </div>
    );
  }

  if (loadStatus === 'unavailable') {
    return (
      <div className="min-h-screen bg-warm-white text-aubergine">
        <BrandHeader />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-8">
          <div className="rounded-xl border border-divider bg-paper p-8 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-aubergine">
              This resume is unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-ink">
              It may have been deleted or belongs to a different account.
            </p>
            <div className="mt-6">
              <Link
                to="/resumes"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-aubergine hover:opacity-95"
              >
                Back to My resumes
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (loadStatus === 'retryable_error' && resumeId) {
    return (
      <div className="min-h-screen bg-warm-white text-aubergine">
        <BrandHeader />
        <main className="mx-auto max-w-xl px-4 py-16 sm:px-8">
          <StatusBanner
            variant="error"
            action={
              <button
                type="button"
                onClick={() => void loadExistingResume(resumeId)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-semibold text-aubergine hover:bg-warm-white"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                <span>Retry</span>
              </button>
            }
          >
            {loadErrorMessage ?? 'Could not load this resume.'}
          </StatusBanner>
          <div className="mt-4">
            <Link
              to="/resumes"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-aubergine underline underline-offset-2"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>Back to My resumes</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const statusText = isSaving
    ? 'Saving…'
    : saveError
      ? 'Save failed'
      : hasUnsavedChanges
        ? 'Unsaved changes'
        : hasSavedOnce
          ? 'Saved'
          : 'Unsaved draft';

  const statusColorClass = isSaving
    ? 'text-muted-ink'
    : saveError
      ? 'text-error'
      : hasUnsavedChanges
        ? 'text-aubergine'
        : hasSavedOnce
          ? 'text-success'
          : 'text-muted-ink';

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
              aria-live="polite"
              className={`text-sm font-semibold ${statusColorClass}`}
            >
              {statusText}
            </span>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveDraft()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-coral px-4 py-2 text-sm font-semibold text-aubergine hover:opacity-95 disabled:opacity-60"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span>{isSaving ? 'Saving…' : 'Save draft'}</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-medium text-aubergine hover:bg-warm-white disabled:opacity-60"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              <span>{isExporting ? 'Preparing PDF…' : 'Download PDF'}</span>
            </button>
          </div>
        </div>

        {saveError ? (
          <StatusBanner
            variant="error"
            className="mt-5"
            action={
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDraft()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-semibold text-aubergine hover:bg-warm-white disabled:opacity-60"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                <span>Retry save</span>
              </button>
            }
          >
            {saveError}
          </StatusBanner>
        ) : null}

        {exportError ? (
          <StatusBanner
            variant="error"
            className="mt-5"
            action={
              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handleDownloadPdf()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-control-border bg-paper px-4 py-2 text-sm font-semibold text-aubergine hover:bg-warm-white disabled:opacity-60"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                <span>Retry PDF</span>
              </button>
            }
          >
            {exportError}
          </StatusBanner>
        ) : null}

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
                    aria-invalid={Boolean(exportFieldErrors.fullName)}
                    aria-describedby={
                      exportFieldErrors.fullName
                        ? 'personal-full-name-error'
                        : undefined
                    }
                    {...register('fullName', {
                      onChange: () =>
                        setExportFieldErrors((prev) => ({
                          ...prev,
                          fullName: undefined,
                        })),
                    })}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                  {exportFieldErrors.fullName ? (
                    <p
                      id="personal-full-name-error"
                      role="alert"
                      className="mt-1.5 text-sm text-error"
                    >
                      {exportFieldErrors.fullName}
                    </p>
                  ) : null}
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
                    aria-invalid={Boolean(exportFieldErrors.email)}
                    aria-describedby={
                      exportFieldErrors.email
                        ? 'personal-email-error'
                        : undefined
                    }
                    {...register('email', {
                      onChange: () =>
                        setExportFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        })),
                    })}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                  {exportFieldErrors.email ? (
                    <p
                      id="personal-email-error"
                      role="alert"
                      className="mt-1.5 text-sm text-error"
                    >
                      {exportFieldErrors.email}
                    </p>
                  ) : null}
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
                <div>
                  <label
                    htmlFor="personal-location"
                    className="block text-sm font-medium text-aubergine"
                  >
                    Location (optional)
                  </label>
                  <input
                    id="personal-location"
                    type="text"
                    {...register('location')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                </div>
                <div>
                  <label
                    htmlFor="personal-portfolio"
                    className="block text-sm font-medium text-aubergine"
                  >
                    Portfolio or LinkedIn URL (optional)
                  </label>
                  <input
                    id="personal-portfolio"
                    type="url"
                    placeholder="https://"
                    aria-invalid={Boolean(exportFieldErrors.portfolioUrl)}
                    aria-describedby={
                      exportFieldErrors.portfolioUrl
                        ? 'personal-portfolio-error'
                        : undefined
                    }
                    {...register('portfolioUrl', {
                      onChange: () =>
                        setExportFieldErrors((prev) => ({
                          ...prev,
                          portfolioUrl: undefined,
                        })),
                    })}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                  />
                  {exportFieldErrors.portfolioUrl ? (
                    <p
                      id="personal-portfolio-error"
                      role="alert"
                      className="mt-1.5 text-sm text-error"
                    >
                      {exportFieldErrors.portfolioUrl}
                    </p>
                  ) : null}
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
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={isEducationOpen}
                  aria-controls={educationSectionId}
                  onClick={() => setIsEducationOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-left text-lg font-semibold text-aubergine"
                >
                  <span>Education</span>
                  {isEducationOpen ? (
                    <ChevronUp aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-control-border bg-paper px-3 py-2 text-sm font-medium text-aubergine hover:bg-warm-white"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Add education</span>
                </button>
              </div>

              {isEducationOpen ? (
                <div id={educationSectionId} className="mt-4 space-y-4">
                  {education.length === 0 ? (
                    <p className="text-sm text-muted-ink">
                      No education entries yet. Add your school or degree.
                    </p>
                  ) : (
                    education.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="space-y-3 rounded-lg border border-divider bg-warm-white/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-aubergine">
                            Education #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveEducation(entry.id)}
                            aria-label={`Remove education entry ${idx + 1}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-error hover:bg-paper"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`edu-inst-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Institution
                            </label>
                            <input
                              id={`edu-inst-${entry.id}`}
                              type="text"
                              value={entry.institution}
                              onChange={(e) =>
                                handleUpdateEducation(
                                  entry.id,
                                  'institution',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`edu-degree-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Degree or course
                            </label>
                            <input
                              id={`edu-degree-${entry.id}`}
                              type="text"
                              value={entry.degree}
                              onChange={(e) =>
                                handleUpdateEducation(
                                  entry.id,
                                  'degree',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`edu-year-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Graduation year
                            </label>
                            <input
                              id={`edu-year-${entry.id}`}
                              type="text"
                              placeholder="Expected May 2029"
                              value={entry.graduationYear}
                              onChange={(e) =>
                                handleUpdateEducation(
                                  entry.id,
                                  'graduationYear',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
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

            <div className="rounded-xl border border-divider bg-paper p-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={isProjectsOpen}
                  aria-controls={projectsSectionId}
                  onClick={() => setIsProjectsOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-left text-lg font-semibold text-aubergine"
                >
                  <span>Projects</span>
                  {isProjectsOpen ? (
                    <ChevronUp aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-control-border bg-paper px-3 py-2 text-sm font-medium text-aubergine hover:bg-warm-white"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Add project</span>
                </button>
              </div>

              {isProjectsOpen ? (
                <div id={projectsSectionId} className="mt-4 space-y-4">
                  {projects.length === 0 ? (
                    <p className="text-sm text-muted-ink">
                      No projects yet. Add a coursework or personal project.
                    </p>
                  ) : (
                    projects.map((project, idx) => (
                      <div
                        key={project.id}
                        className="space-y-3 rounded-lg border border-divider bg-warm-white/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-aubergine">
                            Project #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveProject(project.id)}
                            aria-label={`Remove project entry ${idx + 1}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-error hover:bg-paper"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label
                              htmlFor={`proj-name-${project.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Project name
                            </label>
                            <input
                              id={`proj-name-${project.id}`}
                              type="text"
                              value={project.name}
                              onChange={(e) =>
                                handleUpdateProject(
                                  project.id,
                                  'name',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`proj-desc-${project.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Short description
                            </label>
                            <textarea
                              id={`proj-desc-${project.id}`}
                              rows={2}
                              value={project.description}
                              onChange={(e) =>
                                handleUpdateProject(
                                  project.id,
                                  'description',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`proj-url-${project.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Project URL (optional)
                            </label>
                            <input
                              id={`proj-url-${project.id}`}
                              type="url"
                              placeholder="https://"
                              value={project.url}
                              onChange={(e) =>
                                handleUpdateProject(
                                  project.id,
                                  'url',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            <div className="rounded-xl border border-divider bg-paper p-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={isWorkOpen}
                  aria-controls={workSectionId}
                  onClick={() => setIsWorkOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-left text-lg font-semibold text-aubergine"
                >
                  <span>Work experience</span>
                  {isWorkOpen ? (
                    <ChevronUp aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddWork}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-control-border bg-paper px-3 py-2 text-sm font-medium text-aubergine hover:bg-warm-white"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Add experience</span>
                </button>
              </div>

              {isWorkOpen ? (
                <div id={workSectionId} className="mt-4 space-y-4">
                  {workExperience.length === 0 ? (
                    <p className="text-sm text-muted-ink">
                      Optional. Add internships, part-time jobs, or campus roles.
                    </p>
                  ) : (
                    workExperience.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="space-y-3 rounded-lg border border-divider bg-warm-white/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-aubergine">
                            Experience #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveWork(entry.id)}
                            aria-label={`Remove work experience entry ${idx + 1}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-error hover:bg-paper"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`work-org-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Organization
                            </label>
                            <input
                              id={`work-org-${entry.id}`}
                              type="text"
                              value={entry.organization}
                              onChange={(e) =>
                                handleUpdateWork(
                                  entry.id,
                                  'organization',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`work-role-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Role
                            </label>
                            <input
                              id={`work-role-${entry.id}`}
                              type="text"
                              value={entry.role}
                              onChange={(e) =>
                                handleUpdateWork(
                                  entry.id,
                                  'role',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`work-dates-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Dates
                            </label>
                            <input
                              id={`work-dates-${entry.id}`}
                              type="text"
                              placeholder="May 2026 – Aug 2026"
                              value={entry.dates}
                              onChange={(e) =>
                                handleUpdateWork(
                                  entry.id,
                                  'dates',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`work-desc-${entry.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Short description
                            </label>
                            <textarea
                              id={`work-desc-${entry.id}`}
                              rows={2}
                              value={entry.description}
                              onChange={(e) =>
                                handleUpdateWork(
                                  entry.id,
                                  'description',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            <div className="rounded-xl border border-divider bg-paper p-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={isCertsOpen}
                  aria-controls={certsSectionId}
                  onClick={() => setIsCertsOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-left text-lg font-semibold text-aubergine"
                >
                  <span>Certifications</span>
                  {isCertsOpen ? (
                    <ChevronUp aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddCert}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-control-border bg-paper px-3 py-2 text-sm font-medium text-aubergine hover:bg-warm-white"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Add certification</span>
                </button>
              </div>

              {isCertsOpen ? (
                <div id={certsSectionId} className="mt-4 space-y-4">
                  {certifications.length === 0 ? (
                    <p className="text-sm text-muted-ink">
                      Optional. Add relevant coursework certificates or credentials.
                    </p>
                  ) : (
                    certifications.map((cert, idx) => (
                      <div
                        key={cert.id}
                        className="space-y-3 rounded-lg border border-divider bg-warm-white/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-aubergine">
                            Certification #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCert(cert.id)}
                            aria-label={`Remove certification entry ${idx + 1}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-error hover:bg-paper"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`cert-name-${cert.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Certification name
                            </label>
                            <input
                              id={`cert-name-${cert.id}`}
                              type="text"
                              value={cert.name}
                              onChange={(e) =>
                                handleUpdateCert(
                                  cert.id,
                                  'name',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`cert-issuer-${cert.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Issuer
                            </label>
                            <input
                              id={`cert-issuer-${cert.id}`}
                              type="text"
                              value={cert.issuer}
                              onChange={(e) =>
                                handleUpdateCert(
                                  cert.id,
                                  'issuer',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`cert-year-${cert.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Year
                            </label>
                            <input
                              id={`cert-year-${cert.id}`}
                              type="text"
                              placeholder="2026"
                              value={cert.year}
                              onChange={(e) =>
                                handleUpdateCert(
                                  cert.id,
                                  'year',
                                  e.target.value,
                                )
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label
                              htmlFor={`cert-url-${cert.id}`}
                              className="block text-sm font-medium text-aubergine"
                            >
                              Credential URL (optional)
                            </label>
                            <input
                              id={`cert-url-${cert.id}`}
                              type="url"
                              placeholder="https://"
                              value={cert.url}
                              onChange={(e) =>
                                handleUpdateCert(cert.id, 'url', e.target.value)
                              }
                              className="mt-1 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          </section>

          <section
            aria-label="Live preview"
            className={`lg:col-span-6 ${
              activeMobileTab === 'edit' ? 'hidden lg:block' : ''
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold tracking-wide text-muted-ink uppercase">
                Live preview
              </h2>
              <div
                role="group"
                aria-label="Resume template"
                className="inline-flex rounded-lg border border-divider bg-paper p-1"
              >
                <button
                  type="button"
                  aria-pressed={selectedTemplate === 'classic'}
                  onClick={() => setSelectedTemplate('classic')}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold ${
                    selectedTemplate === 'classic'
                      ? 'bg-coral text-aubergine'
                      : 'text-muted-ink hover:text-aubergine'
                  }`}
                >
                  Classic
                </button>
                <button
                  type="button"
                  aria-pressed={selectedTemplate === 'modern'}
                  onClick={() => setSelectedTemplate('modern')}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold ${
                    selectedTemplate === 'modern'
                      ? 'bg-coral text-aubergine'
                      : 'text-muted-ink hover:text-aubergine'
                  }`}
                >
                  Modern
                </button>
              </div>
            </div>
            <div className="shadow-sm">
              {selectedTemplate === 'modern' ? (
                <ModernPreview content={previewContent} />
              ) : (
                <ClassicPreview content={previewContent} />
              )}
            </div>
          </section>
        </div>
      </main>

      <ConfirmDialog
        isOpen={blocker.state === 'blocked'}
        title="Discard unsaved changes?"
        description="You have unsaved changes in this resume draft. Leaving now will discard edits made since your last save."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        isDestructive
        onConfirm={() => {
          blocker.proceed?.();
        }}
        onCancel={() => {
          blocker.reset?.();
        }}
      />
    </div>
  );
}
