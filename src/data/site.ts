export type Project = {
  slug: string;
  title: string;
  description: string;
  status: 'live' | 'soon';
  tagline?: string;
  downloads?: string;
  playStoreUrl?: string;
  screenshot?: { src: string; alt: string; width: number; height: number };
};

type Site = {
  name: string;
  nickname: string;
  role: string;
  selfTaught: boolean;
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
  moreProjects: readonly { title: string; githubUrl: string }[];
  meta: { description: string; socialImagePath: string };
};

export const site: Site = {
  name: 'Rishikesh K',
  nickname: 'Richi',
  role: 'Flutter developer',
  selfTaught: true,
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
      description: 'A private offline diary and mood tracker.',
      status: 'live',
      tagline: 'No account. No cloud. Just you.',
      downloads: '500+ downloads',
      playStoreUrl: 'https://play.google.com/store/apps/details?id=com.rishikeshk.journeo',
      screenshot: {
        src: '/images/journeo.png',
        alt: 'Journeo dashboard showing a daily insight and a weekly mood chart.',
        width: 800,
        height: 1731,
      },
    },
    {
      slug: 'flowlens',
      title: 'FlowLens',
      description: 'A BLoC inspector.',
      status: 'soon',
    },
  ],
  moreProjects: [
    { title: 'FlutterShip Pro', githubUrl: 'https://github.com/rishikesh-dev/fluttership' },
    { title: 'Inveio', githubUrl: 'https://github.com/rishikesh-dev/inveio' },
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
