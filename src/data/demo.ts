/**
 * Sample content used only when SANITY_PROJECT_ID is not set.
 * Mirrors the CMS data shape so the full site can be reviewed before Sanity is connected.
 */
import manifest from './placeholder-manifest.json';
import type { Category, Photo, Post } from '../lib/types';

const m = manifest as Record<string, { w: number; h: number }>;
const photo = (name: string, alt: string, isFeatured = false): Photo => ({
  id: name, alt, width: m[name].w, height: m[name].h, source: 'local', ref: `/placeholder/${name}.jpg`, isFeatured,
});
const gallery = (prefix: string, alt: string, featured = 1): Photo[] =>
  [1, 2, 3, 4, 5, 6].map((i) => photo(`${prefix}-${i}`, `${alt}, still ${i}`, i === featured));

const C = {
  commercial: { title: 'Commercial', slug: 'commercial' },
  fashion: { title: 'Fashion', slug: 'fashion' },
  food: { title: 'Food & Culinary', slug: 'food-culinary' },
  hospitality: { title: 'Hospitality', slug: 'hospitality' },
};

export const demoCategories: Category[] = [
  { ...C.commercial, showOnHome: true, cover: photo('cat-commercial', 'Commercial work'), description: 'Got a product and not a lot of time to tell its story? Say no more. We live for that kind of challenge.' },
  { ...C.fashion, showOnHome: true, cover: photo('cat-fashion', 'Fashion work'), description: 'Texture, movement and attitude. Lookbooks and campaigns shot with a point of view.' },
  { ...C.food, showOnHome: true, cover: photo('cat-food', 'Food and culinary work'), description: 'Always hungry, always shooting. Every plate gets its own moment in the spotlight.' },
  { ...C.hospitality, showOnHome: true, cover: photo('cat-hospitality', 'Hospitality work'), description: 'Hotels, resorts and restaurants captured the way guests hope to remember them.' },
];

const mk = (p: Omit<Post, 'featuredImage'>): Post => ({ ...p, featuredImage: p.images.find((i) => i.isFeatured) ?? p.images[0] });

export const demoPosts: Post[] = [
  mk({ id: 'p1', title: 'Summer Spot', slug: 'summer-spot', publishedAt: '2026-11-20', categories: [C.commercial], images: gallery('summer', 'Summer Spot', 2),
    description: 'A thirty-second television spot for Brightside, shot across two golden-hour evenings on the coast.\n\nWe wanted the product to feel like part of the afternoon, not an interruption to it. Natural light, long lenses, and a lot of patience from a very good cast.' }),
  mk({ id: 'p2', title: 'Moments in Between', slug: 'moments-in-between', publishedAt: '2026-10-08', categories: [C.commercial], images: gallery('moments', 'Moments in Between', 1),
    description: 'A digital campaign for Orbit built around the small pauses in a working day.\n\nCut in three formats (vertical, square and widescreen) so it sits properly on every screen it lands on.' }),
  mk({ id: 'p3', title: 'Rhythm of the City', slug: 'rhythm-of-the-city', publishedAt: '2026-09-02', categories: [C.hospitality, C.commercial], images: gallery('rhythm', 'Rhythm of the City', 5),
    description: 'A brand film for Harbor, following a single day from the first ferry to the last light.' }),
  mk({ id: 'p4', title: 'Atelier Season', slug: 'atelier-season', publishedAt: '2026-07-14', categories: [C.fashion], images: gallery('atelier', 'Atelier Season', 2),
    description: 'Lookbook and campaign stills for the autumn collection, shot on location in a converted textile mill.' }),
  mk({ id: 'p5', title: 'The Harvest Table', slug: 'the-harvest-table', publishedAt: '2026-05-30', categories: [C.food], images: gallery('harvest', 'The Harvest Table', 1),
    description: 'Menu photography and a short film for a farm-to-table restaurant. Every plate shot within minutes of leaving the pass.' }),
  mk({ id: 'p6', title: 'Coastline Retreat', slug: 'coastline-retreat', publishedAt: '2026-03-11', categories: [C.hospitality], images: gallery('coastline', 'Coastline Retreat', 4),
    description: 'A full visual identity shoot for a boutique resort: rooms, dining, spa and the long walk down to the water.' }),
];
export const demoFeaturedId = 'p3';
