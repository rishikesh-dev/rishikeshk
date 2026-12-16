import { defineConfig } from 'astro/config';
import { loadContent } from './src/lib/content.ts';

/** @type {import('astro').AstroIntegration} */
const portfolioContent = {
  name: 'portfolio-content',
  hooks: {
    'astro:config:setup': async ({ config, logger, updateConfig }) => {
      const { content, source } = await loadContent(config.root, (message) => logger.warn(message));
      logger.info(`Portfolio content source: ${source}`);
      const id = 'virtual:portfolio-content';
      const resolvedId = '\0' + id;
      updateConfig({
        site: content.profile.meta.url,
        vite: {
          plugins: [{
            name: 'portfolio-content-snapshot',
            resolveId: (requested) => requested === id ? resolvedId : undefined,
            load: (requested) => requested === resolvedId ? `export default ${JSON.stringify(content)};` : undefined,
          }],
        },
      });
    },
  },
};

export default defineConfig({ build: { inlineStylesheets: 'always' }, integrations: [portfolioContent] });
