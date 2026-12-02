export type ResumeTemplate = 'classic';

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

export interface ResumeContent {
  personal: PersonalInfo;
  summary: string;
  education: EducationEntry[];
  skills: string[];
  projects: ProjectEntry[];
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
