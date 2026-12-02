import { z } from 'zod';
import type { ResumeContent } from './types';

export function isSafeHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .default('')
  .refine(isSafeHttpUrl, 'Enter a valid http:// or https:// URL');

export const personalInfoSchema = z.object({
  fullName: z.string().trim().default(''),
  email: z.string().trim().default(''),
  phone: z.string().trim().default(''),
  location: z.string().trim().default(''),
  portfolioUrl: optionalUrlSchema,
});

export const educationEntrySchema = z.object({
  id: z.string().min(1),
  institution: z.string().trim().default(''),
  degree: z.string().trim().default(''),
  graduationYear: z.string().trim().default(''),
});

export const projectEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().default(''),
  description: z.string().trim().default(''),
  url: optionalUrlSchema,
});

export const workExperienceEntrySchema = z.object({
  id: z.string().min(1),
  organization: z.string().trim().default(''),
  role: z.string().trim().default(''),
  dates: z.string().trim().default(''),
  description: z.string().trim().default(''),
});

export const certificationEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().default(''),
  issuer: z.string().trim().default(''),
  year: z.string().trim().default(''),
  url: optionalUrlSchema,
});

export const resumeContentSchema = z.object({
  personal: personalInfoSchema.default({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    portfolioUrl: '',
  }),
  summary: z.string().trim().default(''),
  education: z.array(educationEntrySchema).default([]),
  skills: z.array(z.string().trim()).default([]),
  projects: z.array(projectEntrySchema).default([]),
  workExperience: z.array(workExperienceEntrySchema).default([]),
  certifications: z.array(certificationEntrySchema).default([]),
});

export const exportResumeSchema = z.object({
  personal: personalInfoSchema.extend({
    fullName: z.string().trim().min(1, 'Full name is required to download PDF'),
    email: z
      .string()
      .trim()
      .min(1, 'Contact email is required to download PDF')
      .email('Enter a valid contact email address'),
  }),
});

export function createEmptyResumeContent(): ResumeContent {
  return {
    personal: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      portfolioUrl: '',
    },
    summary: '',
    education: [],
    skills: [],
    projects: [],
    workExperience: [],
    certifications: [],
  };
}

export function normalizeResumeContent(raw: unknown): ResumeContent {
  const parsed = resumeContentSchema.safeParse(raw);
  if (!parsed.success) {
    return createEmptyResumeContent();
  }
  return {
    ...parsed.data,
    skills: parsed.data.skills.map((skill) => skill.trim()).filter(Boolean),
  };
}

export function skillsFromInput(input: string): string[] {
  return input
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function skillsToInput(skills: string[]): string {
  return skills.join(', ');
}
