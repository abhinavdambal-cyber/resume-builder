import { z } from 'zod';
import { supabase } from '../../lib/supabase';
import { normalizeResumeContent, resumeContentSchema } from './schemas';
import type {
  ResumeContent,
  ResumeRecord,
  ResumeSummary,
  ResumeTemplate,
} from './types';

export type ResumeDataErrorCode =
  | 'unavailable'
  | 'validation_failed'
  | 'retryable_error'
  | 'unauthenticated';

export type ResumeApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ResumeDataErrorCode; message: string };

const uuidSchema = z.string().uuid();

const dashboardRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  template: z.enum(['classic', 'modern']),
  updated_at: z.string(),
});

const fullResumeRowSchema = dashboardRowSchema.extend({
  owner_id: z.string().uuid(),
  content: z.unknown(),
  created_at: z.string(),
});

const RESUME_SELECT_FIELDS =
  'id, owner_id, title, template, content, created_at, updated_at';

function toClientTemplate(template: 'classic' | 'modern'): ResumeTemplate {
  // P0 renders Classic; P1 enables Modern in Phase 6.
  return template === 'classic' ? 'classic' : 'classic';
}

function toResumeRecord(
  row: z.infer<typeof fullResumeRowSchema>,
): ResumeRecord {
  return {
    id: row.id,
    owner_id: row.owner_id,
    title: row.title,
    template: toClientTemplate(row.template),
    content: normalizeResumeContent(row.content),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapPostgrestError(
  error: { code?: string; message?: string },
  fallbackMessage: string,
): { code: ResumeDataErrorCode; message: string } {
  const code = error.code ?? '';
  if (code === 'PGRST116' || code === '42501') {
    return {
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }
  if (code === '23514' || code === '22P02') {
    return {
      code: 'validation_failed',
      message: error.message || 'Resume data did not pass validation.',
    };
  }
  return {
    code: 'retryable_error',
    message: fallbackMessage,
  };
}

export async function listResumes(): Promise<
  ResumeApiResult<ResumeSummary[]>
> {
  if (!supabase) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Supabase is not configured.',
    };
  }

  const { data, error } = await supabase
    .from('resumes')
    .select('id, title, template, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    return {
      ok: false,
      ...mapPostgrestError(
        error,
        'Could not load your resumes. Please try again.',
      ),
    };
  }

  const parsedRows = z.array(dashboardRowSchema).safeParse(data ?? []);
  if (!parsedRows.success) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Received unexpected resume data from the server.',
    };
  }

  return {
    ok: true,
    data: parsedRows.data.map((row) => ({
      id: row.id,
      title: row.title,
      template: toClientTemplate(row.template),
      updated_at: row.updated_at,
    })),
  };
}

export async function getResumeById(
  resumeId: string,
): Promise<ResumeApiResult<ResumeRecord>> {
  if (!uuidSchema.safeParse(resumeId).success) {
    return {
      ok: false,
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }

  if (!supabase) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Supabase is not configured.',
    };
  }

  const { data, error } = await supabase
    .from('resumes')
    .select(RESUME_SELECT_FIELDS)
    .eq('id', resumeId)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      ...mapPostgrestError(
        error,
        'Could not load this resume. Please try again.',
      ),
    };
  }

  if (!data) {
    return {
      ok: false,
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }

  const parsedRow = fullResumeRowSchema.safeParse(data);
  if (!parsedRow.success) {
    return {
      ok: false,
      code: 'validation_failed',
      message: 'This resume could not be parsed.',
    };
  }

  return {
    ok: true,
    data: toResumeRecord(parsedRow.data),
  };
}

export interface SaveResumeInput {
  id: string;
  isExisting: boolean;
  title: string;
  template: ResumeTemplate;
  content: ResumeContent;
}

export async function saveResumeDraft(
  input: SaveResumeInput,
): Promise<ResumeApiResult<ResumeRecord>> {
  if (!uuidSchema.safeParse(input.id).success) {
    return {
      ok: false,
      code: 'validation_failed',
      message: 'Invalid draft identifier.',
    };
  }

  if (!supabase) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Supabase is not configured.',
    };
  }

  const normalizedTitle = input.title.trim() || 'Untitled resume';
  const parsedContent = resumeContentSchema.safeParse(input.content);
  if (!parsedContent.success) {
    return {
      ok: false,
      code: 'validation_failed',
      message: 'Please check your resume fields before saving.',
    };
  }

  const normalizedContent: ResumeContent = {
    ...parsedContent.data,
    skills: parsedContent.data.skills.map((s) => s.trim()).filter(Boolean),
  };

  if (!input.isExisting) {
    const { data, error } = await supabase
      .from('resumes')
      .insert({
        id: input.id,
        title: normalizedTitle,
        template: input.template,
        content: normalizedContent,
      })
      .select(RESUME_SELECT_FIELDS)
      .single();

    if (error) {
      // Handle retry after a lost insert response by checking ownership and updating.
      if (error.code === '23505') {
        const existingCheck = await getResumeById(input.id);
        if (existingCheck.ok) {
          return saveResumeDraft({
            ...input,
            isExisting: true,
          });
        }
        return {
          ok: false,
          code: 'unavailable',
          message: 'This resume is unavailable.',
        };
      }

      return {
        ok: false,
        ...mapPostgrestError(
          error,
          'Could not save your draft. Your edits are still here—please retry.',
        ),
      };
    }

    const parsedRow = fullResumeRowSchema.safeParse(data);
    if (!parsedRow.success) {
      return {
        ok: false,
        code: 'retryable_error',
        message: 'Save response was incomplete. Please retry.',
      };
    }

    return {
      ok: true,
      data: toResumeRecord(parsedRow.data),
    };
  }

  const { data, error } = await supabase
    .from('resumes')
    .update({
      title: normalizedTitle,
      template: input.template,
      content: normalizedContent,
    })
    .eq('id', input.id)
    .select(RESUME_SELECT_FIELDS)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      ...mapPostgrestError(
        error,
        'Could not save your changes. Your edits are still here—please retry.',
      ),
    };
  }

  if (!data) {
    return {
      ok: false,
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }

  const parsedRow = fullResumeRowSchema.safeParse(data);
  if (!parsedRow.success) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Save response was incomplete. Please retry.',
    };
  }

  return {
    ok: true,
    data: toResumeRecord(parsedRow.data),
  };
}

export async function deleteResumeById(
  resumeId: string,
): Promise<ResumeApiResult<{ id: string }>> {
  if (!uuidSchema.safeParse(resumeId).success) {
    return {
      ok: false,
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }

  if (!supabase) {
    return {
      ok: false,
      code: 'retryable_error',
      message: 'Supabase is not configured.',
    };
  }

  const { data, error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .select('id')
    .maybeSingle();

  if (error) {
    // Verify whether the server actually deleted the row despite a lost response.
    const verify = await getResumeById(resumeId);
    if (!verify.ok && verify.code === 'unavailable') {
      return { ok: true, data: { id: resumeId } };
    }

    return {
      ok: false,
      ...mapPostgrestError(
        error,
        'Could not delete this resume. Please try again.',
      ),
    };
  }

  if (!data || data.id !== resumeId) {
    return {
      ok: false,
      code: 'unavailable',
      message: 'This resume is unavailable.',
    };
  }

  return { ok: true, data: { id: data.id } };
}
