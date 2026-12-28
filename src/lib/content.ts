import { client, isDemo } from './sanity';
import { parseVideo, withAutoplay } from './video';
import { toLink } from './links';
import {
  demoAbout, demoAlbums, demoApps, demoBlogs, demoHomeRaw, demoServices, demoVideos, demoCategories,
} from '../data/demo';
import { DEFAULT_ABOUT, DEFAULT_CONTACT, DEFAULT_HERO, DEFAULT_SERVICES, DEFAULT_SETTINGS } from '../data/defaults';
import type {
  AboutPage, Album, App, Blog, Card, Category, CategoryRef, ContactPage, HomePage, Item, Photo, Section,
  Seo, ServicesPage, SiteSettings, Video,
} from './types';

/* ── GROQ ─────────────────────────────────────────────── */
// Projection applied to any image field. Hotspot is returned as fx/fy (0-1).
const IMG = `{ _key, alt, caption, isFeatured, "ref": asset._ref,
  "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip, "fx": hotspot.x, "fy": hotspot.y }`;
const SEO = `seo{ title, description, noIndex, "image": image${IMG} }`;
const CATS = `"categories": categories[]->{ title, "slug": slug.current }`;
const LIVE = `defined(slug.current) && defined(publishedAt) && publishedAt <= now()`;
const LINK = `{ label, target, customUrl }`;

export const VIDEOS_QUERY = `*[_type == "video" && ${LIVE}] | order(publishedAt desc) {
  _id, title, "slug": slug.current, description, client, publishedAt, videoUrl,
  "thumbnail": thumbnail${IMG}, ${CATS}, ${SEO} }`;

export const ALBUMS_QUERY = `*[_type == "photoAlbum" && ${LIVE}] | order(publishedAt desc) {
  _id, title, "slug": slug.current, description, publishedAt,
  "images": images[defined(asset)]${IMG}, ${CATS}, ${SEO} }`;

export const BLOGS_QUERY = `*[_type == "blog" && ${LIVE}] | order(publishedAt desc) {
  _id, title, "slug": slug.current, excerpt, author, publishedAt, "updatedAt": _updatedAt,
  "cover": cover${IMG}, ${CATS}, ${SEO},
  "body": body[]{ ..., _type == "image" => { ..., "ref": asset._ref,
    "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip } } }`;

const RICH = `[]{ ..., _type == "image" => { ..., "ref": asset._ref,
    "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip } }`;
export const APPS_QUERY = `*[_type == "app" && ${LIVE}] | order(publishedAt desc) {
  _id, title, "slug": slug.current, tagline, summary, version, platform, publishedAt, "updatedAt": _updatedAt, downloadUrl,
  "file": file.asset->{ url, originalFilename, size }, "videoUrl": video.asset->url, "videoPoster": videoPoster${IMG}, videoCaptions, "icon": icon${IMG}, "screenshot": screenshot${IMG},
  "body": body${RICH}, "guide": guide${RICH}, ${SEO} }`;

export const CATEGORIES_QUERY = `*[_type == "category" && defined(slug.current)] | order(order asc, title asc) {
  title, "slug": slug.current, description, "cover": cover${IMG} }`;

export const SETTINGS_QUERY = `*[_id == "siteSettings"][0]{
  siteName, descriptor, description, footerNote, projectTypes, intros,
  "logo": logo${IMG}, "defaultSeoImage": defaultSeoImage${IMG},
  nav[]${LINK}, contact{ address, email, phone, hours }, socials[]{ label, url } }`;

export const HOME_QUERY = `*[_id == "homePage"][0]{
  ${SEO},
  hero{ headline, text, buttonLabel, reelUrl, bgType, "bgImage": bgImage${IMG}, "bgVideoFile": bgVideoFile.asset->url, bgVideoUrl, buttonLink${LINK} },
  sections[]{ _key, _type, label, heading, text, source, count, layout,
    "ref": item._ref, "refs": items[]._ref, button${LINK},
    "panels": panels[]{ title, description, "image": image${IMG}, button${LINK} },
    "stats": stats[]{ tag, value, label },
    "logos": logos[]{ name, "logo": logo${IMG} } } }`;

export const ABOUT_QUERY = `*[_id == "aboutPage"][0]{ heading, intro, body, "image": image${IMG}, values[]{ title, text }, ${SEO} }`;
export const SERVICES_QUERY = `*[_id == "servicesPage"][0]{ heading, intro, services[]{ title, text, tags }, ctaHeading, ctaLabel, ${SEO} }`;
export const CONTACT_QUERY = `*[_id == "contactPage"][0]{ heading, intro, ${SEO} }`;

/* ── Normalisers ──────────────────────────────────────── */
export function toPhoto(raw: any, fallbackAlt = ''): Photo | undefined {
  if (!raw?.ref || !raw.width || !raw.height) return undefined;
  return {
    id: raw._key ?? raw.ref, alt: raw.alt || fallbackAlt, width: raw.width, height: raw.height, lqip: raw.lqip,
    source: raw.local ? 'local' : 'sanity', ref: raw.ref, isFeatured: !!raw.isFeatured, caption: raw.caption || undefined,
    focal: raw.fx != null && raw.fy != null ? { x: raw.fx * 100, y: raw.fy * 100 } : undefined,
  };
}
const toSeo = (raw: any, alt = ''): Seo => ({
  title: raw?.title || undefined, description: raw?.description || undefined,
  image: toPhoto(raw?.image, alt), noIndex: !!raw?.noIndex,
});
const toPhotos = (raw: any[] | null | undefined, alt: string) => (raw ?? []).map((i) => toPhoto(i, alt)).filter((i): i is Photo => !!i);
const plain = (blocks: any[] = []) => blocks.filter((b) => b._type === 'block').map((b) => (b.children ?? []).map((c: any) => c.text).join('')).join(' ');
const minutes = (blocks: any[]) => Math.max(1, Math.round(plain(blocks).split(/\s+/).filter(Boolean).length / 200));

const toVideo = (r: any): Video => ({
  type: 'video', id: r._id, title: r.title, slug: r.slug, description: r.description ?? '', client: r.client || undefined,
  publishedAt: r.publishedAt, videoUrl: r.videoUrl ?? '', thumbnail: toPhoto(r.thumbnail, r.title),
  categories: r.categories ?? [], seo: toSeo(r.seo, r.title),
});
const toAlbum = (r: any): Album => {
  const images = toPhotos(r.images, r.title);
  return { type: 'album', id: r._id, title: r.title, slug: r.slug, description: r.description ?? '', publishedAt: r.publishedAt,
    images, featuredImage: images.find((i) => i.isFeatured) ?? images[0], categories: r.categories ?? [], seo: toSeo(r.seo, r.title) };
};
const toBlog = (r: any): Blog => ({
  type: 'blog', id: r._id, title: r.title, slug: r.slug, excerpt: r.excerpt ?? '', author: r.author || undefined,
  publishedAt: r.publishedAt, updatedAt: r.updatedAt, cover: toPhoto(r.cover, r.title), body: r.body ?? [],
  readingMinutes: minutes(r.body ?? []), categories: r.categories ?? [], seo: toSeo(r.seo, r.title),
});

const fileSize = (bytes?: number) => (!bytes ? undefined : bytes < 1048576 ? `${Math.ceil(bytes / 1024)} KB` : `${Math.round(bytes / 1048576)} MB`);
const toApp = (r: any): App => {
  const name = r.file?.originalFilename as string | undefined;
  const download = r.file?.url
    // ?dl= makes the browser save the file under its own name.
    ? { url: `${r.file.url}?dl=${encodeURIComponent(name ?? '')}`, fileName: name, size: fileSize(r.file.size) }
    : r.downloadUrl ? { url: r.downloadUrl } : undefined;
  return { id: r._id, title: r.title, slug: r.slug, tagline: r.tagline || undefined, summary: r.summary ?? '', publishedAt: r.publishedAt, updatedAt: r.updatedAt,
    version: r.version || undefined, platform: r.platform || undefined, icon: toPhoto(r.icon), screenshot: toPhoto(r.screenshot, `${r.title} screenshot`),
    video: r.videoUrl ? { url: r.videoUrl, poster: toPhoto(r.videoPoster), captions: r.videoCaptions || undefined } : undefined,
    download, body: r.body ?? [], guide: r.guide ?? [], seo: toSeo(r.seo, r.title) };
};

/* ── Cards ────────────────────────────────────────────── */
export const PATHS = { video: '/videos/', album: '/photos/', blog: '/blog/' } as const;
export const urlFor = (i: Item) => `${PATHS[i.type]}${i.slug}/`;
export function toCard(i: Item): Card {
  const base = { type: i.type, id: i.id, title: i.title, href: urlFor(i), tags: i.categories.map((c) => c.title), date: i.publishedAt };
  if (i.type === 'video') {
    const { thumb, embedUrl } = parseVideo(i.videoUrl);
    return { ...base, image: i.thumbnail, thumbUrl: i.thumbnail ? undefined : thumb, subtitle: i.client, playUrl: embedUrl && withAutoplay(embedUrl) };
  }
  if (i.type === 'album') return { ...base, image: i.featuredImage };
  return { ...base, image: i.cover, excerpt: i.excerpt };
}

/* ── Fetching (shared for a few seconds, so one page render asks for each type only once) ── */
const SHARE_MS = 5000;
const memo = <T>(fn: () => Promise<T>) => {
  let p: Promise<T> | undefined;
  let at = 0;
  return () => {
    if (!p || Date.now() - at > SHARE_MS) {
      const next = fn();
      p = next; at = Date.now();
      next.catch(() => { if (p === next) p = undefined; }); // never keep a failed request
    }
    return p;
  };
};
const fetchQ = <T = any>(q: string) => client!.fetch<T>(q);

export const getVideos = memo<Video[]>(async () => (isDemo ? demoVideos : (await fetchQ<any[]>(VIDEOS_QUERY)).map(toVideo)));
export const getAlbums = memo<Album[]>(async () => (isDemo ? demoAlbums : (await fetchQ<any[]>(ALBUMS_QUERY)).map(toAlbum)));
export const getBlogs = memo<Blog[]>(async () => (isDemo ? demoBlogs : (await fetchQ<any[]>(BLOGS_QUERY)).map(toBlog)));
export const getApps = memo<App[]>(async () => (isDemo ? demoApps : (await fetchQ<any[]>(APPS_QUERY)).map(toApp)));
export const appUrl = (a: App) => `/apps/${a.slug}/`;
export const getCategories = memo<Category[]>(async () => isDemo ? demoCategories
  : (await fetchQ<any[]>(CATEGORIES_QUERY)).map((r) => ({ title: r.title, slug: r.slug, description: r.description || undefined, cover: toPhoto(r.cover, r.title) })));

/** Categories that actually contain items of a type (drives each page's filter bar). */
export function usedCategories(items: Item[]): CategoryRef[] {
  const seen = new Map<string, CategoryRef>();
  items.forEach((i) => i.categories.forEach((c) => seen.has(c.slug) || seen.set(c.slug, c)));
  return [...seen.values()].sort((a, b) => a.title.localeCompare(b.title));
}
export function related<T extends Item>(all: T[], current: T, n = 3): T[] {
  const slugs = new Set(current.categories.map((c) => c.slug));
  const others = all.filter((i) => i.id !== current.id);
  return [...others.filter((i) => i.categories.some((c) => slugs.has(c.slug))), ...others].filter((v, i, a) => a.indexOf(v) === i).slice(0, n);
}

/* ── Settings & pages ─────────────────────────────────── */
export const getSettings = memo<SiteSettings>(async () => {
  if (isDemo) return DEFAULT_SETTINGS;
  const r = await fetchQ<any>(SETTINGS_QUERY);
  if (!r) return DEFAULT_SETTINGS;
  const nav = (r.nav ?? []).map(toLink).filter(Boolean) as SiteSettings['nav'];
  return {
    name: r.siteName || DEFAULT_SETTINGS.name,
    descriptor: r.descriptor ?? DEFAULT_SETTINGS.descriptor, description: r.description || DEFAULT_SETTINGS.description,
    logo: toPhoto(r.logo, r.siteName), defaultSeoImage: toPhoto(r.defaultSeoImage, r.siteName),
    nav: nav.length ? nav : DEFAULT_SETTINGS.nav,
    contact: {
      // Anything left blank in the dashboard is simply not shown.
      address: (r.contact?.address ?? '').split('\n').map((s: string) => s.trim()).filter(Boolean),
      email: r.contact?.email ?? '', phone: r.contact?.phone ?? '', hours: r.contact?.hours ?? '',
    },
    socials: (r.socials ?? []).filter((s: any) => s?.url), footerNote: r.footerNote || undefined,
    projectTypes: r.projectTypes?.length ? r.projectTypes : DEFAULT_SETTINGS.projectTypes,
    intros: { ...DEFAULT_SETTINGS.intros, ...Object.fromEntries(Object.entries(r.intros ?? {}).filter(([, v]) => v)) },
  };
});

export const getAbout = memo<AboutPage>(async () => {
  if (isDemo) return demoAbout;
  const r = await fetchQ<any>(ABOUT_QUERY);
  if (!r) return DEFAULT_ABOUT;
  return { heading: r.heading || DEFAULT_ABOUT.heading, intro: r.intro || undefined, body: r.body ?? [], image: toPhoto(r.image, r.heading),
    values: (r.values ?? []).filter((v: any) => v?.title), seo: toSeo(r.seo) };
});
export const getServices = memo<ServicesPage>(async () => {
  if (isDemo) return demoServices;
  const r = await fetchQ<any>(SERVICES_QUERY);
  if (!r) return DEFAULT_SERVICES;
  return { heading: r.heading || 'Services', intro: r.intro || undefined,
    services: (r.services ?? []).filter((s: any) => s?.title).map((s: any) => ({ title: s.title, text: s.text ?? '', tags: s.tags ?? [] })),
    ctaHeading: r.ctaHeading || undefined, ctaLabel: r.ctaLabel || undefined, seo: toSeo(r.seo) };
});
export const getContact = memo<ContactPage>(async () => {
  if (isDemo) return DEFAULT_CONTACT;
  const r = await fetchQ<any>(CONTACT_QUERY);
  return r ? { heading: r.heading || DEFAULT_CONTACT.heading, intro: r.intro ?? DEFAULT_CONTACT.intro, seo: toSeo(r.seo) } : DEFAULT_CONTACT;
});

/* ── Homepage builder ─────────────────────────────────── */
const LIVE_DEFAULT_SECTIONS = [
  { _key: 'd1', _type: 'carouselBlock', heading: 'Recent *work*.', source: 'videos', count: 6, layout: 'carousel', button: { label: 'View all videos', target: 'videos' } },
  { _key: 'd2', _type: 'carouselBlock', heading: 'Latest *photography*.', source: 'albums', count: 6, layout: 'carousel', button: { label: 'View all photos', target: 'photos' } },
];

export const getHome = memo<HomePage>(async () => {
  const raw: any = isDemo ? demoHomeRaw : await fetchQ<any>(HOME_QUERY);
  const [videos, albums, blogs] = await Promise.all([getVideos(), getAlbums(), getBlogs()]);
  const all: Item[] = [...videos, ...albums, ...blogs];
  const byId = new Map(all.map((i) => [i.id, i]));
  const latest = (src: string, n: number): Item[] => (src === 'videos' ? videos : src === 'albums' ? albums : src === 'blogs' ? blogs : []).slice(0, n);

  const sections: Section[] = [];
  for (const s of (raw?.sections ?? (raw ? [] : LIVE_DEFAULT_SECTIONS)) as any[]) {
    const key = s._key;
    switch (s._type) {
      case 'featuredBlock': {
        const item = byId.get(s.ref);
        if (item) sections.push({ kind: 'featured', key, label: s.label || undefined, card: toCard(item) });
        break;
      }
      case 'carouselBlock': {
        const items = s.source === 'manual' || !s.source ? ((s.refs ?? []) as string[]).map((id) => byId.get(id)).filter(Boolean) as Item[] : latest(s.source, s.count ?? 6);
        if (items.length) sections.push({ kind: 'carousel', key, heading: s.heading || undefined, layout: s.layout === 'grid' ? 'grid' : 'carousel', cards: items.map(toCard), button: toLink(s.button) });
        break;
      }
      case 'panelsBlock': {
        const panels = (s.panels ?? []).filter((p: any) => p?.title).map((p: any) => ({
          title: p.title, description: p.description || undefined, image: toPhoto(p.image, p.title), button: toLink(p.button) }));
        if (panels.length) sections.push({ kind: 'panels', key, label: s.label || undefined, panels });
        break;
      }
      case 'introBlock':
        sections.push({ kind: 'intro', key, heading: s.heading || undefined, text: s.text || undefined,
          stats: (s.stats ?? []).filter((x: any) => x?.value).map((x: any) => ({ tag: x.tag || undefined, value: x.value, label: x.label ?? '' })) });
        break;
      case 'logosBlock': {
        const items = (s.logos ?? []).filter((l: any) => l?.name || l?.logo).map((l: any) => ({ name: l.name ?? '', logo: toPhoto(l.logo, l.name) }));
        if (items.length) sections.push({ kind: 'logos', key, items });
        break;
      }
      case 'textBlock':
        sections.push({ kind: 'text', key, heading: s.heading || undefined, text: s.text || undefined, button: toLink(s.button) });
        break;
      case 'ctaBlock':
        if (s.heading) sections.push({ kind: 'cta', key, heading: s.heading, button: toLink(s.button) });
        break;
    }
  }
  const h = raw?.hero ?? {};
  return {
    seo: toSeo(raw?.seo),
    hero: {
      headline: h.headline || DEFAULT_HERO.headline, text: h.text ?? DEFAULT_HERO.text, buttonLabel: h.buttonLabel ?? DEFAULT_HERO.buttonLabel,
      reelUrl: h.reelUrl || undefined, buttonLink: toLink(h.buttonLink),
      bgImage: h.bgType === 'video' ? toPhoto(h.bgImage) : toPhoto(h.bgImage, ''), bgVideoUrl: h.bgType === 'video' ? h.bgVideoFile || h.bgVideoUrl || undefined : undefined,
    },
    sections,
  };
});

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Everything that should appear in the sitemap. */
export async function getIndexable() {
  const [v, a, b] = await Promise.all([getVideos(), getAlbums(), getBlogs()]);
  return ([...v, ...a, ...b] as Item[]).filter((i) => !i.seo.noIndex);
}
