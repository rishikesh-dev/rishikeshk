import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { contentFiles, validateContent, type Content, type ContentFile } from './content-schema.ts';

import { readCaretVersions } from '../data/pubspec.ts';

type Sources = Record<ContentFile, string>;

async function readSources(read: (file: ContentFile) => Promise<string>): Promise<Sources> {
  const files = await Promise.all(contentFiles.map(async (file) => [file, await read(file)] as const));
  return Object.fromEntries(files) as Sources;
}

export async function loadContent(root: URL, warn: (message: string) => void) {
  const repo = process.env.CONTENT_REPO?.trim();
  const branch = process.env.CONTENT_BRANCH?.trim() || 'main';
  const cacheDir = new URL('.cache/content/', root);
  const cacheKey = createHash('sha256').update(JSON.stringify([repo, branch])).digest('hex');
  const cacheFile = new URL(`snapshot-${cacheKey}.json`, cacheDir);
  const token = process.env.GITHUB_TOKEN?.trim();
  let remoteFailure: string;
  const pubspec = await readFile(new URL('src/data/pubspec.yaml', root), 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
  const localProjects = await readFile(new URL('src/content/projects.json', root), 'utf8');
  const validateSnapshot = (sources: Sources, directory?: string): Content => {
    const content = validateContent({ ...sources, 'projects.json': localProjects }, directory);
    readCaretVersions(pubspec, content.skills.map(({ name }) => name));
    return content;
  };

  if (!repo) {
    const sources = await readSources(file => readFile(new URL('src/content/' + file, root), 'utf8'));
    return { content: validateSnapshot(sources), source: 'local' } as const;
  }

  try {
    if (!/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(repo)) throw new Error('CONTENT_REPO must be in owner/name format');
    const signal = AbortSignal.timeout(8_000);
    const raw = `https://raw.githubusercontent.com/${repo}/refs/heads/${branch.split('/').map(encodeURIComponent).join('/')}`;
    const sources = await readSources(async (file) => {
      if (file === 'projects.json') return localProjects;
      const response = await fetch(`${raw}/${file}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        redirect: 'error',
        signal,
      });
      if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`);
      return response.text();
    });

    const content = validateSnapshot(sources, `${repo}@${branch}`);
    try {
      await mkdir(cacheDir, { recursive: true });
      const staged = new URL(`snapshot-${randomUUID()}.tmp`, cacheDir);
      await writeFile(staged, JSON.stringify(sources));
      await rename(staged, cacheFile);
    } catch {
      warn('PORTFOLIO CONTENT: using REMOTE content. Could not save the cache.');
    }
    return { content, source: 'remote' } as const;
  } catch (error) {
    remoteFailure = error instanceof Error ? error.message : String(error);
  }

  try {
    const sources: Sources = JSON.parse(await readFile(cacheFile, 'utf8'));
    const content = validateSnapshot(sources, '.cache/content');
    warn(`PORTFOLIO CONTENT FALLBACK: using CACHE. Remote ${repo}@${branch} failed: ${remoteFailure}`);
    return { content, source: 'cache' } as const;
  } catch (error) {
    const cacheFailure = (error as NodeJS.ErrnoException).code === 'ENOENT'
      ? 'no cached snapshot'
      : error instanceof Error ? error.message : String(error);
    warn(`PORTFOLIO CONTENT FALLBACK: using BUNDLED src/content. Remote ${repo}@${branch} failed: ${remoteFailure}; cache: ${cacheFailure}`);
  }

  const sources = await readSources(async (file) => {
    try {
      return await readFile(new URL(`src/content/${file}`, root), 'utf8');
    } catch {
      throw new Error(`Portfolio content: src/content/${file}: could not read the bundled JSON file.`);
    }
  });
  return { content: validateSnapshot(sources), source: 'bundled' } as const;
}
