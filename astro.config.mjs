import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Set PUBLIC_SITE_URL on your host (e.g. https://www.yourdomain.com) so canonical
// URLs, the sitemap and social cards use your real domain.
const site = process.env.PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://riverstreetpictures.com');

export default defineConfig({
  site,
  // Pages are cached and refreshed from the dashboard content at most once a minute,
  // so published changes appear without a rebuild.
  output: 'server',
  adapter: vercel({ isr: { expiration: 60 } }),
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
