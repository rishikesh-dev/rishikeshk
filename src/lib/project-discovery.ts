import { readStudy } from './readme-study.ts';
import type { Content } from './content-schema';

type Project = Content['projects'][number];
type Listing = {
  name: string;
  full_name: string;
  topics: string[];
  description: string | null;
  private: boolean;
  archived: boolean;
};

export async function discover(owner: string, request = fetch, pinned = new Set<string>()): Promise<Listing[]> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const signal = AbortSignal.timeout(8000);
  const projects: Listing[] = [];
  for (let page = 1; ; page++) {
    const url = new URL(`https://api.github.com/users/${encodeURIComponent(owner)}/repos`);
    url.search = new URLSearchParams({ per_page: '100', page: String(page), sort: 'pushed' }).toString();
    const response = await request(url, {
      redirect: 'error',
      signal,
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const rows: Listing[] = await response.json();
    if (!Array.isArray(rows)) throw new Error('invalid GitHub response');
    for (const row of rows) {
      if (row.private !== false || row.archived !== false || !Array.isArray(row.topics)) continue;
      if (!/^[\w.-]+$/.test(row.name)) continue;
      if (!pinned.has(row.full_name.toLowerCase()) &&
          !row.topics.some(t => ['portfolio','portfolio-featured','portfolio-case-study'].includes(t))) continue;
      if (row.full_name.toLowerCase() !== `${owner}/${row.name}`.toLowerCase()) continue;
      projects.push(row);
    }
    if (!response.headers.get('link')?.includes('rel="next"')) return projects;
  }
}

export async function projectCatalog(local: Project[], owner: string, request = fetch): Promise<Project[]> {
  try {
    const pinned = new Set(local.flatMap(p => p.repo && !p.hidden ? [p.repo.toLowerCase()] : []));
    const listings = await discover(owner, request, pinned);
    // GitHub returns the most recently pushed repository first.
    const result = [...local];
    let promoted: Project | undefined;
    const entries = await Promise.all(listings.map(async item => {
      const repo = item.full_name;
      const existing = local.find(p => p.repo?.toLowerCase() === repo.toLowerCase());
      const slug = existing?.slug ?? item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!slug || existing?.hidden || (!existing && local.some(p => p.slug === slug))) return;
      let study = readStudy('', repo);
      try {
        const response = await request(new URL('https://api.github.com/repos/' + repo + '/readme'), {
          headers: { Accept: 'application/vnd.github.raw+json',
            ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}) },
          redirect: 'error', signal: AbortSignal.timeout(8000),
        });
        if (response.ok) study = readStudy(await response.text(), repo);
      } catch { console.warn('README unavailable for ' + repo); }
      const description = existing?.description || item.description?.trim() || study.summary;
      if (!description) {
        console.warn('Skipping ' + repo + ': add a GitHub description or README.');
        return;
      }
      const promote = item.topics.includes('portfolio-featured');
      if (existing && !promote && !study.screenshots.length && !study.features.length) return;
      const project: Project = {
        slug, title: item.name, description, repo, discovered: true,
        tags: item.topics.filter(t => !t.startsWith('portfolio')).slice(0,4),
        featured:false, hidden:false, tagline:undefined, accentColor:'#211a34',
        playStoreUrl:undefined, downloads:undefined, pubDevUrl:undefined, liveUrl:undefined,
        ...existing,
        screenshots:existing?.screenshots?.length ? existing.screenshots : study.screenshots,
        highlights:study.features,
      };
      return {project, existing, promote};
    }));
    for (const entry of entries) {
      if (!entry) continue;
      const {project, existing, promote} = entry;
      if (existing) result[result.indexOf(existing)] = project;
      else if (!result.some(p => p.slug === project.slug)) result.push(project);
      else continue;
      if (promote && !promoted) promoted = project;
    }
    if (promoted) return [{...promoted, featured:true}, ...result.filter(p => p !== promoted)];
    return result;
  } catch (error) {
    console.warn('Projects: GitHub discovery failed. Using local projects.', error instanceof Error ? error.message : error);
    return local;
  }
}
