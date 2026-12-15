import type { Content } from './content-schema';
import { loadRepositoryMetadata, updatedLabel } from './github';

function visibleProjects(projects: Content['projects']) {
  const seen = new Set<string>();
  return projects.filter(({ slug, hidden }) => {
    if (hidden || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}

export function featuredProjects(projects: Content['projects']) {
  const candidate = visibleProjects(projects).find(({ featured }) => featured);
  return candidate?.screenshots?.length ? [candidate] : [];
}

export async function projectsView(content: Content) {
  const visible = visibleProjects(content.projects);
  const featured = featuredProjects(visible);
  const requestedFeatured = visible.find(({ featured }) => featured);
  if (requestedFeatured && !featured.length) {
    console.warn(`Projects content: ${requestedFeatured.slug} is featured but has no screenshots; rendering as a grid card.`);
  }

  const allRepos = new URL(content.profile.links.github);
  allRepos.searchParams.set('tab', 'repositories');
  const grid = visible.filter(({ slug }) => slug !== featured[0]?.slug).slice(0, 6);
  const repos = [...featured, ...grid].flatMap(({ repo }) => repo ? [repo] : []);
  const metadata = await loadRepositoryMetadata(repos);
  const now = Date.now();

  const projects = grid.map((project) => {
    const repo = project.repo ? metadata.get(project.repo.toLowerCase()) : undefined;
    return {
      ...project,
      dart: repo?.language?.toLowerCase() === 'dart',
      language: repo?.language,
      github: repo?.html_url,
      href: repo?.html_url ?? project.liveUrl ?? project.playStoreUrl,
      stars: repo?.stargazers_count ?? 0,
      updated: updatedLabel(repo?.pushed_at, now),
    };
  });
  return { featured, projects, allRepos: allRepos.href };
}

export type ProjectsView = Awaited<ReturnType<typeof projectsView>>;
