export type ResumeTemplate = 'classic' | 'modern';

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  graduationYear: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  description: string;
  url: string;
}

export interface WorkExperienceEntry {
  id: string;
  organization: string;
  role: string;
  dates: string;
  description: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  year: string;
  url: string;
}

export interface ResumeContent {
  personal: PersonalInfo;
  summary: string;
  education: EducationEntry[];
  skills: string[];
  projects: ProjectEntry[];
  workExperience: WorkExperienceEntry[];
  certifications: CertificationEntry[];
}

export interface ResumeSummary {
  id: string;
  title: string;
  template: ResumeTemplate;
  updated_at: string;
}

export interface ResumeRecord extends ResumeSummary {
  owner_id: string;
  content: ResumeContent;
  created_at: string;
}
