import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set PUBLIC_SITE_URL in Cloudflare Pages (e.g. https://www.yourdomain.com)
// so canonical URLs and the sitemap use your real domain.
const site = process.env.PUBLIC_SITE_URL || 'https://lumen-site.pages.dev';

export default defineConfig({
  site,
  output: 'static',
  integrations: [sitemap()],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
