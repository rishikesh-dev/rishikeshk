import { mkdir, writeFile } from 'node:fs/promises';

type Repository = {
  name: string;
  description?: string;
  language?: string;
  topics: string[];
  stars: number;
  pushedAt?: string;
  url: string;
  homepage?: string;
};

function cleanText(value: unknown) {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function homepageURL(value: unknown) {
  const candidate = cleanText(value);
  if (!candidate) return;
  try {
    const url = new URL(candidate);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // Repositories sometimes have a free-form or invalid homepage field.
  }
}

export async function loadPortfolioRepositories(owner: string) {
  const repositories = new Map<string, Repository>();
  if (!/^[a-z0-9-]+$/i.test(owner)) return [];
  const token = process.env.GITHUB_TOKEN?.trim();
  const signal = AbortSignal.timeout(5_000);
  try {
    for (let page = 1; ; page++) {
      const response = await fetch(
        `https://api.github.com/users/${owner}/repos?type=owner&per_page=100&page=${page}`,
        {
          headers: {
            Accept: 'application/vnd.github+json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          redirect: 'error',
          signal,
        },
      );
      if (!response.ok) break;
      const items = await response.json();
      if (!Array.isArray(items)) break;

      for (const item of items) {
        const name = cleanText(item.name);
        const url = cleanText(item.html_url);
        const topics = Array.isArray(item.topics) ? item.topics.map(cleanText).filter(Boolean) as string[] : [];
        if (!name || !url?.startsWith('https://github.com/') || item.private !== false ||
            item.archived || !topics.some((topic) => topic.toLowerCase() === 'portfolio')) continue;
        const key = name.toLowerCase();
        if (repositories.has(key)) continue;
        repositories.set(key, {
          name,
          url,
          topics,
          description: cleanText(item.description),
          language: cleanText(item.language),
          stars: Number.isSafeInteger(item.stargazers_count) ? item.stargazers_count : 0,
          pushedAt: cleanText(item.pushed_at),
          homepage: homepageURL(item.homepage),
        });
      }
      if (!response.headers.get('link')?.includes('rel="next"')) break;
    }
  } catch {
    // Keep the featured case study and GitHub link available offline.
  }

  const results = [...repositories.values()].sort((a, b) =>
    (b.pushedAt ?? '').localeCompare(a.pushedAt ?? '') || a.name.localeCompare(b.name),
  );
  try {
    await mkdir('.cache', { recursive: true });
    await writeFile('.cache/github.json', JSON.stringify(results, null, 2) + '\n');
  } catch {
    // A read-only build directory does not prevent rendering.
  }
  return results;
}

export function updatedLabel(timestamp: string | undefined, now: number) {
  if (!timestamp) return;
  const pushed = Date.parse(timestamp);
  if (!Number.isFinite(pushed)) return;
  const days = Math.max(0, Math.floor((now - pushed) / 86_400_000));
  return `Updated ${days} ${days === 1 ? 'day' : 'days'} ago`;
}
