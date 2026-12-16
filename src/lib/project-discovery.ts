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

export async function discover(owner: string, request = fetch): Promise<Listing[]> {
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
      if (!row.topics.includes('portfolio') || !/^[\w.-]+$/.test(row.name)) continue;
      if (row.full_name.toLowerCase() !== `${owner}/${row.name}`.toLowerCase()) continue;
      projects.push(row);
    }
    if (!response.headers.get('link')?.includes('rel="next"')) return projects;
  }
}

export async function projectCatalog(local: Project[], owner: string, request = fetch): Promise<Project[]> {
  try {
    const listings = await discover(owner, request);
    const slugs = new Set(local.map(p => p.slug));
    const repos = new Set(local.map(p => p.repo?.toLowerCase()));
    const result = [...local];
    for (const item of listings) {
      const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const repo = item.full_name.toLowerCase();
      // Reserve local slugs even for hidden entries and the repo-less featured app.
      if (!slug || slugs.has(slug) || repos.has(repo)) continue;
      const description = item.description?.trim();
      if (!description) {
        console.warn(`Projects: skipping ${repo} without a description. Add one on GitHub or in projects.json.`);
        continue;
      }
      slugs.add(slug);
      repos.add(repo);
      result.push({
        slug, title: item.name, description, repo: item.full_name,
        tags: item.topics.filter(topic => topic !== 'portfolio').slice(0, 4),
        featured: false, hidden: false, tagline: undefined, accentColor: undefined,
        screenshots: undefined, downloads: undefined, playStoreUrl: undefined,
        pubDevUrl: undefined, liveUrl: undefined,
      });
    }
    return result;
  } catch (error) {
    console.warn('Projects: GitHub discovery failed. Using local projects.', error instanceof Error ? error.message : error);
    return local;
  }
}
