import type { APIRoute } from 'astro';
import { appUrl, getApps, getIndexable, urlFor } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
  const [items, allApps] = await Promise.all([getIndexable(), getApps()]);
  const apps = allApps.filter((a) => !a.seo.noIndex).map((a) => ({ loc: new URL(appUrl(a), site).toString(), lastmod: (a.updatedAt ?? a.publishedAt).slice(0, 10) }));
  const fixed = ['/', '/videos/', '/photos/', '/blog/', '/apps/', '/about/', '/services/', '/contact/'].map((p) => ({ loc: new URL(p, site).toString() }));
  const dynamic = items.map((i) => ({ loc: new URL(urlFor(i), site).toString(), lastmod: (i.type === 'blog' && i.updatedAt ? i.updatedAt : i.publishedAt).slice(0, 10) }));
  const urls = [...fixed, ...dynamic, ...apps].map((u: any) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
