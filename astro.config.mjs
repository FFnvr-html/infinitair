// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Domain is still open (infinitair.com vs infinitair.ph). Update `site` once decided.
export default defineConfig({
  site: 'https://infinitair.com',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap()],
});
