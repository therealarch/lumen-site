export interface Photo {
  id: string; alt: string; width: number; height: number; lqip?: string;
  source: 'sanity' | 'local'; ref: string;
  /** Focal point (0-100) chosen with the hotspot tool in the CMS. */
  focal?: { x: number; y: number };
  isFeatured?: boolean; caption?: string;
}
export interface Seo { title?: string; description?: string; image?: Photo; noIndex?: boolean }
export interface CategoryRef { title: string; slug: string }
export interface Category extends CategoryRef { description?: string; cover?: Photo }
export interface Link { label?: string; href: string; external: boolean }

interface Base { id: string; title: string; slug: string; publishedAt: string; categories: CategoryRef[]; seo: Seo }
export interface Video extends Base { type: 'video'; description: string; client?: string; videoUrl: string; thumbnail?: Photo }
export interface Album extends Base { type: 'album'; description: string; images: Photo[]; featuredImage?: Photo }
export interface Blog extends Base {
  type: 'blog'; excerpt: string; updatedAt?: string; author?: string; cover?: Photo;
  body: any[]; readingMinutes: number;
}
/** A downloadable program. */
export interface App {
  id: string; title: string; slug: string; tagline?: string; summary: string; publishedAt: string; updatedAt?: string;
  version?: string; platform?: string; icon?: Photo; screenshot?: Photo;
  video?: { url: string; poster?: Photo; captions?: string };
  download?: { url: string; fileName?: string; size?: string };
  body: any[]; guide: any[]; seo: Seo;
}
export type Item = Video | Album | Blog;

/** Uniform shape used by every card on the site. */
export interface Card {
  type: Item['type']; id: string; title: string; href: string;
  image?: Photo; thumbUrl?: string; tags: string[]; subtitle?: string; excerpt?: string; date: string;
  /** Player address, for videos that can play in place. */
  playUrl?: string;
}

export interface SiteSettings {
  name: string; descriptor: string; description: string; logo?: Photo;
  nav: Link[];
  contact: { address: string[]; email: string; phone: string; hours: string };
  socials: { label: string; url: string }[];
  footerNote?: string; projectTypes: string[]; defaultSeoImage?: Photo;
  intros: { videos: string; photos: string; blog: string; apps: string };
}

export type Section =
  | { kind: 'featured'; key: string; label?: string; card?: Card }
  | { kind: 'carousel'; key: string; heading?: string; layout: 'carousel' | 'grid'; cards: Card[]; button?: Link }
  | { kind: 'panels'; key: string; label?: string; panels: { title: string; description?: string; image?: Photo; button?: Link }[] }
  | { kind: 'intro'; key: string; heading?: string; text?: string; stats: { tag?: string; value: string; label: string }[] }
  | { kind: 'logos'; key: string; items: { name: string; logo?: Photo }[] }
  | { kind: 'text'; key: string; heading?: string; text?: string; button?: Link }
  | { kind: 'cta'; key: string; heading: string; button?: Link };

export interface HomePage {
  seo: Seo;
  hero: { headline: string; text?: string; buttonLabel?: string; reelUrl?: string; buttonLink?: Link;
    bgImage?: Photo; bgVideoUrl?: string };
  sections: Section[];
}
export interface AboutPage { heading: string; intro?: string; body: any[]; image?: Photo; values: { title: string; text: string }[]; seo: Seo }
export interface ServicesPage { heading: string; intro?: string; services: { title: string; text: string; tags: string[] }[]; ctaHeading?: string; ctaLabel?: string; seo: Seo }
export interface ContactPage { heading: string; intro?: string; seo: Seo }
