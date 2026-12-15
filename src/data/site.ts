export const labels = {
  projects: 'Projects',
  about: 'About',
  skills: 'Skills',
  contact: 'Contact',
  moreProjects: 'More projects',
  caseStudy: 'Case study',
  sendEmail: 'Send email',
  backToProjects: 'Back to projects',
  viewProjects: 'View projects',
  resume: 'Download resume',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  playStore: 'Play Store',
} as const;

export const sections = [
  { id: 'projects', label: labels.projects },
  { id: 'about', label: labels.about },
  { id: 'skills', label: labels.skills },
  { id: 'contact', label: labels.contact },
] as const;

export const skillsUI = {
  filename: 'pubspec.yaml',
  dependencyKey: 'dependencies',
  command: '$ flutter pub get',
  result: 'Got dependencies!',
} as const;
