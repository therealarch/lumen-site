import type { APIRoute } from 'astro';
import { getBlogs, getSettings, urlFor } from '../../lib/content';
import { esc } from '../../lib/links';

export const GET: APIRoute = async ({ site }) => {
  const [blogs, s] = await Promise.all([getBlogs(), getSettings()]);
  const items = blogs.filter((b) => !b.seo.noIndex).slice(0, 30).map((b) => {
    const url = new URL(urlFor(b), site).toString();
    return `<item><title>${esc(b.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(b.publishedAt).toUTCString()}</pubDate><description>${esc(b.excerpt)}</description></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(s.name)} blog</title><link>${new URL('/blog/', site)}</link><description>${esc(s.description)}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
