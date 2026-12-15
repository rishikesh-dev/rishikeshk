export type CaseStudy = {
  label: string;
  headline: string;
  tint: string;
  proof: readonly string[];
  screenshots: readonly {
    src: string;
    alt: string;
    backgroundSize?: string;
    backgroundPosition?: string;
  }[];
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  status: 'live' | 'soon' | 'listed';
  tagline?: string;
  downloads?: string;
  playStoreUrl?: string;
  githubUrl?: string;
  caseStudy?: CaseStudy;
};

type Site = {
  name: string;
  nickname: string;
  role: string;
  selfTaught: boolean;
  aboutStatement: string;
  location: string;
  timeZone: string;
  email: string;
  links: { github: string; linkedIn?: string };
  resumePath: string;
  availability: string;
  hero: { headline: string; emphasis: string; description: string };
  stack: readonly string[];
  packages: readonly string[];
  projects: readonly Project[];
  meta: { description: string; socialImagePath: string };
};

export const site: Site = {
  name: 'Rishikesh K',
  nickname: 'Richi',
  role: 'Flutter developer',
  selfTaught: true,
  aboutStatement: 'I build apps the way I want to use them: fast, simple and made to last.',
  location: 'Kerala, India',
  timeZone: 'IST (UTC+5:30)',
  email: 'rishikeshk.richi@gmail.com',
  links: { github: 'https://github.com/rishikesh-dev' },
  resumePath: '/resume.pdf',
  availability: 'Open to remote Flutter roles',
  hero: {
    headline: 'Flutter apps with',
    emphasis: 'purpose.',
    description: 'I build high-quality, cross-platform apps with Flutter that solve real problems.',
  },
  stack: ['BLoC', 'Clean Architecture', 'Hive', 'Firebase', 'RevenueCat', 'fl_chart', 'GoRouter'],
  packages: ['revenuecat_bloc'],
  projects: [
    {
      slug: 'journeo',
      title: 'Journeo',
      description: 'Private offline diary & mood tracker. No account. No cloud.',
      status: 'live',
      tagline: 'No account. No cloud. Just you.',
      downloads: '500+ downloads',
      playStoreUrl: 'https://play.google.com/store/apps/details?id=com.rishikeshk.journeo',
      caseStudy: {
        label: 'Featured app',
        headline: 'Your mood, your story.',
        tint: '#211a34',
        proof: ['Offline-first', 'No account needed'],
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
      status: 'listed',
      githubUrl: 'https://github.com/rishikesh-dev/fluttership',
    },
    {
      slug: 'inveio',
      title: 'Inveio',
      description: 'An AI-powered expense management app built with Flutter.',
      status: 'listed',
      githubUrl: 'https://github.com/rishikesh-dev/inveio',
    },
  ],
  meta: {
    description: 'Rishikesh K (Richi), a self-taught Flutter developer from Kerala, India. Open to remote Flutter roles.',
    socialImagePath: '/og.png',
  },
};

export const sections = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

export const toolStrip = ['Flutter', 'BLoC', 'Hive', 'RevenueCat', 'Firebase', 'fl_chart', 'go_router'] as const;

export const caseStudyProjects = site.projects.filter(({ status, caseStudy }) => status === 'live' && caseStudy);
