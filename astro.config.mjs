// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSips from './src/lib/rehype-sips.mjs';

// GitHub Pages sets SITE_URL and BASE_PATH during the build (see .github/workflows/deploy.yml).
// Locally they fall back to a root site, so `npm run dev` just works.
export default defineConfig({
  site: process.env.SITE_URL || 'https://chaiandcharcha.github.io',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  markdown: { processor: unified({ rehypePlugins: [rehypeSips] }) },
  build: { format: 'directory' },
});
