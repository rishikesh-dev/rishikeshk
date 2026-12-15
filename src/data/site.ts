import { readCaretVersions } from './pubspec.ts';

export type CaseStudy = {
  label: string;
  headline: string;
  proof: readonly string[];
};

type Screenshot = {
  src: string;
  alt: string;
  backgroundSize?: string;
  backgroundPosition?: string;
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  status: 'live' | 'soon';
  tagline?: string;
  downloads?: string;
  playStoreUrl?: string;
  githubUrl?: string;
  accent?: string;
  screenshots?: readonly Screenshot[];
  caseStudy?: CaseStudy;
};

const name = 'Rishikesh K';
const role = 'Flutter developer';
const location = 'Kerala, India';
const receiptStack = ['BLoC', 'Hive', 'RevenueCat', 'Firebase', 'fl_chart', 'GoRouter'] as const;
const [stateManagement, ...appTools] = receiptStack;
const stack = [stateManagement, 'Clean Architecture', ...appTools] as const;
const publishedPackage = 'revenuecat_bloc';
const timezoneLabel = 'IST';
const timezone = `${timezoneLabel} (UTC+5:30)`;
const availability = 'Open to remote Flutter roles';
const playStore = 'https://play.google.com/store/apps/details?id=com.rishikeshk.journeo';
const github = 'https://github.com/rishikesh-dev';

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

type Package = { name: string; comment: string; tooltip?: string };
const packages: readonly Package[] = [
  { name: 'flutter_bloc', comment: 'state management' },
  { name: 'hive', comment: 'offline storage' },
  { name: 'purchases_flutter', comment: 'subscriptions (RevenueCat)' },
  { name: 'fl_chart', comment: 'charts' },
  { name: 'go_router', comment: 'navigation' },
  { name: 'firebase_core', comment: 'backend' },
];

type Links = { github: string; linkedin?: string; playStore: string; resume: string };
type BoardingField = { label: string; value: string; status?: boolean };

const links: Links = {
  github,
  linkedin: 'https://in.linkedin.com/in/rishikesh-k-richi',
  playStore,
  resume: '/resume.pdf',
};
const boardingFields: readonly BoardingField[] = [
  { label: 'FROM', value: location },
  { label: 'TO', value: 'Your team' },
  { label: 'ROLE', value: 'Flutter Developer' },
  { label: 'MODE', value: 'Remote' },
  { label: 'TIME ZONE', value: timezone },
  { label: 'STATUS', value: 'Open', status: true },
];

export const site = {
  name,
  nickname: 'Richi',
  role,
  selfTaught: true,
  location,
  timezone,
  timezoneLabel,
  timeZoneId: 'Asia/Kolkata',
  email: 'rishikeshk.richi@gmail.com',
  stack,
  publishedPackage,
  links,
  availability,
  hero: {
    headline: 'Flutter apps with',
    emphasis: 'purpose.',
    description: 'I build high-quality, cross-platform apps with Flutter that solve real problems.',
  },
  about: {
    headline: ['Real products.', 'Real users.'],
    description: 'Self-taught Flutter developer from Kerala. I build it, ship it, and keep it running.',
    receipt: {
      name: 'RICHI K — FLUTTER DEVELOPER',
      location: location.toUpperCase(),
      lines: [
        '1x Self-taught Flutter developer',
        '1x App live on Google Play (Journeo) ... 500+ downloads',
        `1x Package on pub.dev (${publishedPackage})`,
        `Stack: ${receiptStack.join(', ')}`,
      ],
      total: 'TOTAL: real products, real users.',
      stamp: 'OPEN TO REMOTE ROLES',
      printing: 'NOW PRINTING',
      printingDetail: ' — FlowLens, a BLoC inspector',
    },
  },
  skills: {
    headline: 'What I build with.',
    description: 'Every line below is in a real app.',
    filename: 'pubspec.yaml',
    dependencyKey: 'dependencies',
    command: '$ flutter pub get',
    result: 'Got dependencies!',
    packages,
  },
  contact: {
    emailSubject: 'Flutter portfolio inquiry',
    headline: ["Let's build", 'something.'],
    description: `${availability}. I reply fast.`,
    fields: boardingFields,
  },
  projects: [
    {
      slug: 'journeo',
      title: 'Journeo',
      description: 'Private offline diary & mood tracker. No account. No cloud.',
      status: 'live',
      tagline: 'No account. No cloud. Just you.',
      downloads: '500+ downloads',
      playStoreUrl: playStore,
      accent: '#211a34',
      screenshots: [
        {
          src: '/images/journeo.png',
          alt: 'Journeo dashboard showing a daily insight and a weekly mood chart.',
          backgroundSize: '129% auto',
          backgroundPosition: 'center 96%',
        },
        {
          src: '/images/journeo-analytics.png',
          alt: 'Journeo analytics showing a seven-day mood trend.',
          backgroundSize: '129% auto',
          backgroundPosition: 'center 96%',
        },
      ],
      caseStudy: {
        label: 'Featured app',
        headline: 'Your mood, your story.',
        proof: ['Offline-first', 'No account needed'],
      },
    },
    {
      slug: 'flowlens',
      title: 'FlowLens',
      description: 'A BLoC inspector.',
      status: 'soon',
    },
    {
      slug: 'fluttership',
      title: 'FlutterShip Pro',
      description: 'A paid Flutter starter kit with Clean Architecture, BLoC, Firebase Auth, and RevenueCat.',
      status: 'live',
      githubUrl: `${github}/fluttership`,
    },
    {
      slug: 'inveio',
      title: 'Inveio',
      description: 'An AI-powered expense management app built with Flutter.',
      status: 'live',
      githubUrl: `${github}/inveio`,
    },
  ] satisfies readonly Project[] as readonly Project[],
  meta: {
    description: 'Rishikesh K (Richi), a self-taught Flutter developer from Kerala, India. Open to remote Flutter roles.',
    title: `${name} · ${role}`,
    url: 'https://rishikeshk.vercel.app',
    ogImage: '/og.png',
  },
};

export const sections = [
  { id: 'projects', label: labels.projects },
  { id: 'about', label: labels.about },
  { id: 'skills', label: labels.skills },
  { id: 'contact', label: labels.contact },
] as const;

export const toolStrip = ['Flutter', 'BLoC', 'Hive', 'RevenueCat', 'Firebase', 'fl_chart', 'go_router'] as const;

export const caseStudyProjects = site.projects.filter(({ status, caseStudy }) => status === 'live' && caseStudy);

export function pubspecPackages(snapshot: string) {
  const versions = readCaretVersions(snapshot);
  return site.skills.packages.flatMap((pkg) => {
    const version = versions.get(pkg.name);
    return version ? [{ ...pkg, version }] : [];
  });
}
