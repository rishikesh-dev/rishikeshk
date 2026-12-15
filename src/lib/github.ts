import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

type Repository = {
  language?: string;
  pushed_at?: string;
  stargazers_count: number;
  html_url: string;
};

function repositoryMetadata(value: unknown, repo: string): Repository | undefined {
  if (!value || typeof value !== 'object') return;
  const item = value as Record<string, unknown>;
  if (typeof item.html_url !== 'string' ||
      item.html_url.toLowerCase() !== `https://github.com/${repo.toLowerCase()}`) return;
  return {
    language: typeof item.language === 'string' ? item.language.trim() || undefined : undefined,
    pushed_at: typeof item.pushed_at === 'string' ? item.pushed_at : undefined,
    stargazers_count: typeof item.stargazers_count === 'number' && Number.isSafeInteger(item.stargazers_count)
      ? item.stargazers_count : 0,
    html_url: item.html_url,
  };
}

export async function loadRepositoryMetadata(repos: readonly string[], warn = console.warn) {
  const dir = '.cache/github';
  const keys = [...new Set(repos.map((repo) => repo.toLowerCase()))];
  const token = process.env.GITHUB_TOKEN?.trim();

  const entries = await Promise.all(keys.map(async (repo) => {
    const cache = `${dir}/${repo.replace('/', '%2F')}.json`;
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        redirect: 'error',
        signal: AbortSignal.timeout(8_000),
      });
      let metadata: Repository | undefined;
      let unavailable: string | undefined;
      if (response.status === 404) unavailable = 'repository is missing or private';
      else if (!response.ok) throw new Error(`HTTP ${response.status}`);
      else {
        const item = await response.json();
        if (item.private !== false) unavailable = 'repository is private';
        else if (item.archived) unavailable = 'repository is archived';
        else {
          metadata = repositoryMetadata(item, repo);
          if (!metadata) unavailable = 'repository metadata is invalid';
        }
      }

      try {
        await mkdir(dir, { recursive: true });
        const staged = `${cache}.${randomUUID()}.tmp`;
        await writeFile(staged, JSON.stringify(metadata ?? null));
        await rename(staged, cache);
      } catch {
        warn(`GitHub metadata for ${repo}: could not update the local cache.`);
      }
      if (unavailable) warn(`GitHub metadata for ${repo}: ${unavailable}; rendering without GitHub information.`);
      return [repo, metadata] as const;
    } catch (error) {
      let cached: Repository | undefined;
      try {
        cached = repositoryMetadata(JSON.parse(await readFile(cache, 'utf8')), repo);
      } catch {
        // An absent or invalid snapshot leaves the original project entry intact.
      }
      const reason = error instanceof Error ? error.message : String(error);
      warn(`GitHub metadata for ${repo}: ${reason}; ${cached ? 'using cached metadata' : 'rendering without GitHub information'}.`);
      return [repo, cached] as const;
    }
  }));
  return new Map(entries);
}

export function updatedLabel(timestamp: string | undefined, now: number) {
  if (!timestamp) return;
  const pushed = Date.parse(timestamp);
  if (!Number.isFinite(pushed)) return;
  const days = Math.max(0, Math.floor((now - pushed) / 86_400_000));
  return `Updated ${days} ${days === 1 ? 'day' : 'days'} ago`;
}
