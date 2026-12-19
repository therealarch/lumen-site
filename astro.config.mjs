import { defineConfig } from 'astro/config';

// Set PUBLIC_SITE_URL on your host (e.g. https://www.yourdomain.com) so canonical
// URLs, the sitemap and social cards use your real domain.
const site = process.env.PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://lumen-site.vercel.app');

export default defineConfig({
  site,
  output: 'static',
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
