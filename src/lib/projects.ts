import type { Content } from './content-schema';
import { loadRepositoryMetadata, updatedLabel } from './github';

export function visibleProjects(projects: Content['projects']) {
  const seen = new Set<string>();
  return projects.filter(({ slug, hidden }) => {
    if (hidden || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}

export function caseStudies(projects: Content['projects']) {
  return visibleProjects(projects).filter(project => project.hasReadme);
}

export function featuredProjects(projects: Content['projects']) {
  const candidate = visibleProjects(projects).find(({ featured }) => featured);
  return candidate && (candidate.discovered || candidate.screenshots?.length) ? [candidate] : [];
}

export async function projectsView(content: Content) {
  const allRepos = new URL(content.profile.links.github);
  const visible = visibleProjects(content.projects);
  const featured = featuredProjects(visible);
  const requestedFeatured = visible.find(({ featured }) => featured);
  if (requestedFeatured && !featured.length) {
    console.warn(`Projects content: ${requestedFeatured.slug} is featured but has no screenshots; rendering as a grid card.`);
  }

  allRepos.searchParams.set('tab', 'repositories');
  const grid = visible.filter(({ slug }) => slug !== featured[0]?.slug).slice(0, 6);
  const repos = [...featured, ...grid].flatMap(({ repo }) => repo ? [repo] : []);
  const metadata = await loadRepositoryMetadata(repos);
  const now = Date.now();

  const projects = grid.map((project) => {
    const repo = project.repo ? metadata.get(project.repo.toLowerCase()) : undefined;
    const github = repo?.html_url ?? (project.repo && project.discovered
      ? 'https://github.com/' + project.repo : undefined);
    return {
      ...project,
      dart: repo?.language?.toLowerCase() === 'dart',
      language: repo?.language,
      github,
      href: project.hasReadme ? '/work/' + project.slug : undefined,
      stars: repo?.stargazers_count ?? 0,
      updated: updatedLabel(repo?.pushed_at, now),
    };
  });
  return { featured, projects, allRepos: allRepos.href };
}

export type ProjectsView = Awaited<ReturnType<typeof projectsView>>;
