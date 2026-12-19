/**
 * Builds seed/seed.ndjson: every piece of text and sample content the site ships with,
 * in the exact shape the Studio schemas expect, for a one-time `sanity dataset import`.
 * Images are fetched by the importer from BASE (the placeholder images on the live site).
 */
import fs from 'fs';
import { demoAbout, demoAlbums, demoBlogs, demoCategories, demoServices, demoVideos, demoHomeRaw } from '../src/data/demo.ts';
import { DEFAULT_SETTINGS, DEFAULT_CONTACT } from '../src/data/defaults.ts';

const BASE = process.env.SEED_IMAGE_BASE || 'https://lumen-site-neon.vercel.app';
let n = 0;
const key = () => `k${(++n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const image = (ref: string, alt = '', extra: any = {}) => ({ _type: 'image', asset: { _sanityAsset: `image@${BASE}${ref}` }, alt, ...extra });
const ref = (id: string, withKey = false) => ({ _type: 'reference', _ref: id, ...(withKey ? { _key: key() } : {}) });
const slug = (s: string) => ({ _type: 'slug', current: s });
const iso = (d: string) => `${d}T09:00:00.000Z`;
const TARGET: Record<string, string> = { '/': 'home', '/videos/': 'videos', '/photos/': 'photos', '/blog/': 'blog', '/about/': 'about', '/services/': 'services', '/contact/': 'contact' };
const link = (label: string, target: string) => ({ _type: 'link', _key: key(), label, target });
const catRef = (c: { slug: string }) => ref(`category-${c.slug}`, true);
const withKeys = (blocks: any[]) => blocks.map((b) => ({ ...b, _key: b._key ?? key() }));

const docs: any[] = [];

demoCategories.forEach((c, i) => docs.push({ _id: `category-${c.slug}`, _type: 'category', title: c.title, slug: slug(c.slug), description: c.description, order: i + 1 }));

demoVideos.forEach((v) => docs.push({
  _id: `video-${v.slug}`, _type: 'video', title: v.title, slug: slug(v.slug), videoUrl: v.videoUrl, client: v.client, publishedAt: iso(v.publishedAt),
  description: v.description, categories: v.categories.map(catRef), ...(v.thumbnail ? { thumbnail: image(v.thumbnail.ref, v.title) } : {}),
}));

demoAlbums.forEach((a) => docs.push({
  _id: `album-${a.slug}`, _type: 'photoAlbum', title: a.title, slug: slug(a.slug), publishedAt: iso(a.publishedAt), description: a.description,
  categories: a.categories.map(catRef),
  images: a.images.map((p) => image(p.ref, p.alt, { _key: key(), isFeatured: !!p.isFeatured })),
}));

demoBlogs.forEach((b) => docs.push({
  _id: `blog-${b.slug}`, _type: 'blog', title: b.title, slug: slug(b.slug), publishedAt: iso(b.publishedAt), author: b.author, excerpt: b.excerpt,
  categories: b.categories.map(catRef), ...(b.cover ? { cover: image(b.cover.ref, b.title) } : {}), body: withKeys(b.body),
}));

docs.push({
  _id: 'siteSettings', _type: 'siteSettings', siteName: DEFAULT_SETTINGS.name, brand: DEFAULT_SETTINGS.brand, descriptor: DEFAULT_SETTINGS.descriptor,
  description: DEFAULT_SETTINGS.description,
  nav: DEFAULT_SETTINGS.nav.map((x) => link(x.label!, TARGET[x.href] ?? 'home')),
  contact: { address: DEFAULT_SETTINGS.contact.address.join('\n'), email: DEFAULT_SETTINGS.contact.email, phone: DEFAULT_SETTINGS.contact.phone, hours: DEFAULT_SETTINGS.contact.hours },
  socials: DEFAULT_SETTINGS.socials.map((s) => ({ _type: 'social', _key: key(), label: s.label, url: s.url })),
  projectTypes: DEFAULT_SETTINGS.projectTypes,
});

const h = demoHomeRaw.hero as any;
docs.push({
  _id: 'homePage', _type: 'homePage',
  hero: { headline: h.headline, text: h.text, buttonLabel: h.buttonLabel, reelUrl: h.reelUrl, bgType: 'image', bgImage: image(h.bgImage.ref, 'Hero background') },
  sections: [
    { _key: key(), _type: 'featuredBlock', label: 'Featured', item: ref('video-rhythm-of-the-city') },
    { _key: key(), _type: 'carouselBlock', heading: 'Some of our *recent magic*, curated just for you.', source: 'videos', count: 6, layout: 'carousel', button: link('View all videos', 'videos') },
    { _key: key(), _type: 'panelsBlock', label: 'Our work spans across', panels: (demoHomeRaw.sections[2] as any).panels.map((p: any) => ({
      _type: 'panel', _key: key(), title: p.title, description: p.description, image: image(p.image.ref, p.title), button: link(p.button.label, p.button.target) })) },
    { _key: key(), _type: 'carouselBlock', heading: 'Fresh from *the journal*.', source: 'blogs', count: 3, layout: 'grid', button: link('Read the blog', 'blog') },
    { _key: key(), _type: 'introBlock', heading: (demoHomeRaw.sections[4] as any).heading, text: (demoHomeRaw.sections[4] as any).text,
      stats: (demoHomeRaw.sections[4] as any).stats.map((s: any) => ({ _type: 'stat', _key: key(), ...s })) },
    { _key: key(), _type: 'logosBlock', logos: (demoHomeRaw.sections[5] as any).logos.map((l: any) => ({ _type: 'client', _key: key(), name: l.name })) },
  ],
});

docs.push({
  _id: 'aboutPage', _type: 'aboutPage', heading: demoAbout.heading, intro: demoAbout.intro, body: withKeys(demoAbout.body),
  image: image(demoAbout.image!.ref, demoAbout.image!.alt), values: demoAbout.values.map((v) => ({ _type: 'value', _key: key(), ...v })),
});
docs.push({
  _id: 'servicesPage', _type: 'servicesPage', heading: demoServices.heading, intro: demoServices.intro,
  services: demoServices.services.map((s) => ({ _type: 'service', _key: key(), ...s })), ctaHeading: demoServices.ctaHeading, ctaLabel: demoServices.ctaLabel,
});
docs.push({ _id: 'contactPage', _type: 'contactPage', heading: DEFAULT_CONTACT.heading, intro: DEFAULT_CONTACT.intro });

fs.writeFileSync(new URL('./seed.ndjson', import.meta.url), docs.map((d) => JSON.stringify(d)).join('\n') + '\n');
const byType: Record<string, number> = {};
docs.forEach((d) => (byType[d._type] = (byType[d._type] ?? 0) + 1));
console.log(docs.length, 'documents', JSON.stringify(byType));
