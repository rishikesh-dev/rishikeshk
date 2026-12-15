import type { Content } from './content-schema';
import { loadPortfolioRepositories, updatedLabel } from './github';

type Project = Content['projects'][number];

export function featuredProjects(projects: Content['projects']) {
  const project = projects.find((entry) => !entry.hidden && entry.featured);
  return project ? [project] : [];
}

export async function projectsView(content: Content) {
  const featured = featuredProjects(content.projects);
  const repoName = (project: Project) => (project.repo?.split('/').at(-1) ?? project.slug).toLowerCase();
  const excluded = new Set([
    ...featured.map(repoName),
    ...content.projects.filter(({ hidden }) => hidden).map(repoName),
  ]);
  const allRepos = new URL(content.profile.links.github);
  const owner = allRepos.pathname.replace(/^\/|\/$/g, '');
  const now = Date.now();
  const repositories = await loadPortfolioRepositories(owner);
  const projects = repositories.filter(({ name }) => !excluded.has(name.toLowerCase())).map((repo) => {
    const curated = content.projects.find((project) => repoName(project) === repo.name.toLowerCase());
    const dart = repo.language?.toLowerCase() === 'dart';
    return {
      ...repo,
      dart,
      flutter: dart || repo.topics.some((topic) => topic.toLowerCase() === 'flutter'),
      title: curated?.title ?? repo.name,
      description: curated?.description ?? repo.description,
      updated: updatedLabel(repo.pushedAt, now),
    };
  });

  allRepos.searchParams.set('tab', 'repositories');
  return { featured, projects, allRepos: allRepos.href };
}

export type ProjectsView = Awaited<ReturnType<typeof projectsView>>;
