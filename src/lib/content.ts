import { client, isDemo } from './sanity';
import { demoCategories, demoFeaturedId, demoPosts } from '../data/demo';
import type { Category, HomeContent, Photo, Post } from './types';

const IMAGE = `{ _key, alt, isFeatured, "ref": asset._ref,
  "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip }`;

const POSTS_QUERY = `*[_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()]
  | order(publishedAt desc) { _id, title, "slug": slug.current, description, publishedAt, videoUrl,
    "categories": categories[]->{ title, "slug": slug.current },
    "images": images[defined(asset)]${IMAGE} }`;

const CATEGORIES_QUERY = `*[_type == "category" && defined(slug.current)] | order(order asc, title asc) {
  title, "slug": slug.current, description, showOnHome,
  "cover": cover{ "alt": coalesce(alt, ^.title), "ref": asset._ref,
    "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip } }`;

const SETTINGS_QUERY = `*[_id == "siteSettings"][0]{ "featuredPostId": featuredPost._ref }`;

type RawImage = { _key?: string; alt?: string; isFeatured?: boolean; ref?: string; width?: number; height?: number; lqip?: string };

function toPhoto(raw: RawImage | null | undefined, fallbackAlt: string): Photo | undefined {
  if (!raw?.ref || !raw.width || !raw.height) return undefined;
  return { id: raw._key ?? raw.ref, alt: raw.alt || fallbackAlt, width: raw.width, height: raw.height,
    lqip: raw.lqip, source: 'sanity', ref: raw.ref, isFeatured: !!raw.isFeatured };
}

function toPost(r: any): Post {
  const images = ((r.images ?? []) as RawImage[]).map((i) => toPhoto(i, r.title)).filter((i): i is Photo => !!i);
  return { id: r._id, title: r.title, slug: r.slug, description: r.description ?? '', publishedAt: r.publishedAt,
    categories: r.categories ?? [], images, featuredImage: images.find((i) => i.isFeatured) ?? images[0], videoUrl: r.videoUrl || undefined };
}

// Memoised: one fetch per build.
let postsP: Promise<Post[]> | undefined;
let catsP: Promise<Category[]> | undefined;
let featP: Promise<string | undefined> | undefined;

export const getPosts = () => (postsP ??= isDemo ? Promise.resolve(demoPosts) : client!.fetch(POSTS_QUERY).then((rows: any[]) => rows.map(toPost)));

export const getCategories = () => (catsP ??= isDemo ? Promise.resolve(demoCategories)
  : client!.fetch(CATEGORIES_QUERY).then((rows: any[]) => rows.map((r): Category => ({
      title: r.title, slug: r.slug, description: r.description ?? undefined, showOnHome: r.showOnHome !== false, cover: toPhoto(r.cover, r.title) }))));

const getFeaturedId = () => (featP ??= isDemo ? Promise.resolve(demoFeaturedId)
  : client!.fetch(SETTINGS_QUERY).then((r: any) => r?.featuredPostId ?? undefined));

export async function getPost(slug: string) { return (await getPosts()).find((p) => p.slug === slug); }

export async function getHome(): Promise<HomeContent> {
  const [posts, categories, featuredId] = await Promise.all([getPosts(), getCategories(), getFeaturedId()]);
  // The client's explicit pick wins; newest post is only a safety net when nothing is chosen.
  const featured = posts.find((p) => p.id === featuredId) ?? posts[0];
  return { featured, recent: posts.slice(0, 8), categories: categories.filter((c) => c.showOnHome) };
}

/** Categories that actually contain posts (archive filter). */
export async function getUsedCategories(): Promise<Category[]> {
  const [posts, cats] = await Promise.all([getPosts(), getCategories()]);
  const used = new Set(posts.flatMap((p) => p.categories.map((c) => c.slug)));
  return cats.filter((c) => used.has(c.slug));
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
