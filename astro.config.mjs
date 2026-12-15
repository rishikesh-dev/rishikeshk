import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { site } from './src/data/site.ts';
import { contentFiles, validateContent } from './src/lib/content-schema.ts';

/** @type {import('astro').AstroIntegration} */
const validateBundledContent = {
  name: 'validate-bundled-content',
  hooks: {
    'astro:config:setup': async ({ config, command }) => {
      if (command !== 'build') return;
      const directory = new URL('src/content/', config.root);
      const sources = await Promise.all(contentFiles.map(async (file) => {
        try {
          return [file, await readFile(new URL(file, directory), 'utf8')];
        } catch {
          throw new Error(`Portfolio content: src/content/${file}: could not read the bundled JSON file.`);
        }
      }));
      validateContent(Object.fromEntries(sources));
    },
  },
};

export default defineConfig({
  site: site.meta.url,
  integrations: [validateBundledContent],
});
