const comments = {
  flutter_bloc: 'state management',
  hive: 'offline storage',
  purchases_flutter: 'subscriptions (RevenueCat)',
  fl_chart: 'charts',
  go_router: 'navigation',
  firebase_core: 'backend',
} as const;

type PackageName = keyof typeof comments;

// Populate only from Journeo's own pubspec.yaml caret constraints.
const journeoVersions: Partial<Record<PackageName, `^${string}`>> = {};
const packageNames = Object.keys(comments) as PackageName[];

export const skills = {
  label: 'Skills',
  headline: 'What I build with.',
  description: 'Every line below is in a real app.',
  dependencies: packageNames.flatMap((name) => {
    const version = journeoVersions[name];
    return version ? [{ name, version, comment: comments[name] }] : [];
  }),
};
