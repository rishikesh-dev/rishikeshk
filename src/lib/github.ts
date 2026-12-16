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
  const cache = '.cache/github.json';
  type Snapshot = { etag?: string; metadata: Repository };
  let previous: Record<string, Snapshot> = {};
  try {
    previous = JSON.parse(await readFile(cache, 'utf8')) ?? {};
  } catch {
    // A cold or unreadable cache just requires a full response.
  }
  if (import.meta.env.DEV) {
    return new Map(repos.map(repo => {
      const key = repo.toLowerCase();
      return [key, repositoryMetadata(previous[key]?.metadata, key)] as const;
    }));
  }
  const next: Record<string, Snapshot> = {};
  const keys = [...new Set(repos.map((repo) => repo.toLowerCase()))];
  const token = process.env.GITHUB_TOKEN?.trim();

  const entries = await Promise.all(keys.map(async (repo) => {
    const saved = previous[repo];
    const cached = repositoryMetadata(saved?.metadata, repo);
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(cached && saved.etag ? { 'If-None-Match': saved.etag } : {}),
        },
        redirect: 'error',
        signal: AbortSignal.timeout(8_000),
      });
      if (response.status === 304 && cached) {
        next[repo] = saved;
        return [repo, cached] as const;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const item = await response.json();
      if (item.private !== false) throw new Error('private repository');
      if (item.archived) throw new Error('archived repository');
      const metadata = repositoryMetadata(item, repo);
      if (!metadata) throw new Error('invalid metadata');
      next[repo] = { etag: response.headers.get('etag') ?? undefined, metadata };
      return [repo, metadata] as const;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      warn(`GitHub metadata for ${repo}: ${reason}; rendering without GitHub information.`);
      return [repo, undefined] as const;
    }
  }));
  try {
    await mkdir('.cache', { recursive: true });
    const staged = `${cache}.${randomUUID()}.tmp`;
    await writeFile(staged, JSON.stringify(next));
    await rename(staged, cache);
  } catch {
    warn('GitHub metadata: unable to save .cache/github.json');
  }
  return new Map(entries);
}

export function updatedLabel(timestamp: string | undefined, now: number) {
  if (!timestamp) return;
  const pushed = Date.parse(timestamp);
  if (!Number.isFinite(pushed)) return;
  const days = Math.max(0, Math.floor((now - pushed) / 86_400_000));
  return `Updated ${days} ${days === 1 ? 'day' : 'days'} ago`;
}
