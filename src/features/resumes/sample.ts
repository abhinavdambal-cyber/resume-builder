import type { ResumeContent } from './types';

export const SAMPLE_RESUME_TITLE = 'Frontend Internship';

export const SAMPLE_RESUME_CONTENT: ResumeContent = {
  personal: {
    fullName: 'Maya Lin',
    email: 'maya.lin@example.edu',
    phone: '(555) 014-2891',
    location: 'Austin, TX',
    portfolioUrl: 'https://example.edu/maya-lin',
  },
  summary:
    'First-year Computer Science student building accessible web interfaces with React, TypeScript, and PostgreSQL. Seeking a summer software engineering internship.',
  education: [
    {
      id: 'sample-edu-1',
      institution: 'State Institute of Technology',
      degree: 'B.S. in Computer Science',
      graduationYear: 'Expected May 2029',
    },
  ],
  skills: [
    'TypeScript',
    'React',
    'HTML & CSS',
    'Tailwind CSS',
    'PostgreSQL',
    'Git & GitHub',
  ],
  projects: [
    {
      id: 'sample-proj-1',
      name: 'Campus Study Finder',
      description:
        'Built a searchable directory of quiet campus study rooms with live capacity filters and keyboard-accessible cards.',
      url: 'https://example.com/study-finder',
    },
    {
      id: 'sample-proj-2',
      name: 'Coursework Deadline Tracker',
      description:
        'Created a single-page planner that groups lab assignments by due date and exports weekly summaries.',
      url: '',
    },
  ],
  workExperience: [],
  certifications: [],
};
