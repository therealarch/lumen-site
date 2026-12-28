/**
 * Sample content, shown only when SANITY_PROJECT_ID is not set.
 * Shaped like the CMS output so the whole site can be reviewed before Sanity has content.
 */
import manifest from './placeholder-manifest.json';
import type { AboutPage, Album, App, Blog, Category, Photo, ServicesPage, Video } from '../lib/types';

const m = manifest as Record<string, { w: number; h: number }>;
export const photo = (name: string, alt: string, isFeatured = false): Photo => ({
  id: name, alt, width: m[name].w, height: m[name].h, source: 'local', ref: `/placeholder/${name}.jpg`, isFeatured,
});
/** Same as photo() but in the raw shape the GROQ queries return. */
const rawImg = (name: string, alt = '') => ({ ref: `/placeholder/${name}.jpg`, width: m[name].w, height: m[name].h, alt, local: true });

const C = {
  commercial: { title: 'Commercial', slug: 'commercial' }, fashion: { title: 'Fashion', slug: 'fashion' },
  food: { title: 'Food & Culinary', slug: 'food-culinary' }, hospitality: { title: 'Hospitality', slug: 'hospitality' },
};
export const demoCategories: Category[] = [
  { ...C.commercial, description: 'Got a product and not a lot of time to tell its story? Say no more.', cover: photo('cat-commercial', 'Commercial') },
  { ...C.fashion, description: 'Texture, movement and attitude.', cover: photo('cat-fashion', 'Fashion') },
  { ...C.food, description: 'Always hungry, always shooting.', cover: photo('cat-food', 'Food') },
  { ...C.hospitality, description: 'Hotels, resorts and restaurants.', cover: photo('cat-hospitality', 'Hospitality') },
];

const YT = ['https://www.youtube.com/watch?v=YE7VzlLtp-4', 'https://youtu.be/eRsGyueVLvQ', 'https://www.youtube.com/watch?v=R6MlUcmOul8'];
const vid = (i: number, title: string, slug: string, date: string, client: string, cats: any[], thumb: string, desc: string, url = YT[i % 3]): Video => ({
  type: 'video', id: `v${i}`, title, slug, publishedAt: date, client, categories: cats, videoUrl: url, description: desc,
  thumbnail: photo(thumb, title), seo: {},
});
export const demoVideos: Video[] = [
  vid(1, 'Summer Spot', 'summer-spot', '2026-11-20', 'Brightside', [C.commercial], 'summer-1', 'A thirty-second television spot shot across two golden-hour evenings on the coast.\n\nWe wanted the product to feel like part of the afternoon, not an interruption to it.'),
  vid(2, 'Moments in Between', 'moments-in-between', '2026-10-08', 'Orbit', [C.commercial], 'moments-1', 'A digital campaign built around the small pauses in a working day, cut in vertical, square and widescreen.'),
  vid(3, 'Rhythm of the City', 'rhythm-of-the-city', '2026-09-02', 'Harbor', [C.hospitality, C.commercial], 'rhythm-5', 'A brand film following a single day, from the first ferry to the last light.'),
  vid(4, 'Atelier Season', 'atelier-season-film', '2026-07-14', 'Atelier', [C.fashion], 'atelier-5', 'The autumn collection in motion, shot in a converted textile mill.'),
  vid(5, 'The Harvest Table', 'the-harvest-table-film', '2026-05-30', 'Harvest', [C.food], 'harvest-5', 'A short film for a farm-to-table restaurant. Every plate shot within minutes of leaving the pass.'),
  vid(6, 'Coastline Retreat', 'coastline-retreat-film', '2026-03-11', 'Coastline', [C.hospitality], 'coastline-5', 'A boutique resort, from the rooms to the long walk down to the water.'),
];

const gallery = (prefix: string, alt: string, featured = 1): Photo[] =>
  [1, 2, 3, 4, 5, 6].map((i) => photo(`${prefix}-${i}`, `${alt}, still ${i}`, i === featured));
const album = (i: number, title: string, slug: string, date: string, cats: any[], prefix: string, featured: number, desc: string): Album => {
  const images = gallery(prefix, title, featured);
  return { type: 'album', id: `a${i}`, title, slug, publishedAt: date, categories: cats, description: desc, images, featuredImage: images.find((x) => x.isFeatured), seo: {} };
};
export const demoAlbums: Album[] = [
  album(1, 'Atelier Season', 'atelier-season', '2026-07-14', [C.fashion], 'atelier', 2, 'Lookbook and campaign stills for the autumn collection, shot on location in a converted textile mill.'),
  album(2, 'The Harvest Table', 'the-harvest-table', '2026-05-30', [C.food], 'harvest', 1, 'Menu photography for a farm-to-table restaurant, shot within minutes of each plate leaving the pass.'),
  album(3, 'Coastline Retreat', 'coastline-retreat', '2026-03-11', [C.hospitality], 'coastline', 4, 'A full visual identity shoot for a boutique resort: rooms, dining, spa and the walk down to the water.'),
  album(4, 'Rhythm of the City', 'rhythm-of-the-city-stills', '2026-09-02', [C.hospitality, C.commercial], 'rhythm', 5, 'Stills from a single day in the city, first ferry to last light.'),
];

const blk = (k: string, text: string, style = 'normal'): any => ({ _type: 'block', _key: k, style, markDefs: [], children: [{ _type: 'span', _key: k + 's', text, marks: [] }] });
const li = (k: string, text: string): any => ({ ...blk(k, text), listItem: 'bullet', level: 1 });
const blog = (i: number, title: string, slug: string, date: string, excerpt: string, cover: string, cats: any[], body: any[]): Blog => ({
  type: 'blog', id: `b${i}`, title, slug, publishedAt: date, excerpt, author: 'The River Street Pictures team', cover: photo(cover, title), categories: cats, body,
  readingMinutes: Math.max(1, Math.round(body.map((b) => (b.children ?? []).map((c: any) => c.text).join(' ')).join(' ').split(/\s+/).length / 200)), seo: {},
});
export const demoBlogs: Blog[] = [
  blog(1, 'How we plan a one-day commercial shoot', 'plan-a-one-day-commercial-shoot', '2026-12-02',
    'A look at the planning that lets a small crew deliver a full spot, and its cut-downs, in a single day.', 'cat-commercial', [C.commercial], [
      blk('a1', 'A one-day shoot only feels calm when the work before it was thorough. Here is how we get there.'),
      blk('a2', 'Start with the formats', 'h2'),
      blk('a3', 'Before we storyboard, we list every screen the work will land on. Vertical, square and widescreen all need their own framing, so we shoot with all three in mind.'),
      { _type: 'videoEmbed', _key: 'a4', url: YT[0], caption: 'A behind-the-scenes look at one of our shoot days.' },
      blk('a5', 'Our pre-shoot checklist', 'h2'),
      li('a6', 'Locked shot list with the hero shot marked'), li('a7', 'Light plan for each time of day'), li('a8', 'A weather and daylight backup'),
      blk('a9', 'Honest schedules win jobs. We tell clients what fits in the day and what does not.', 'blockquote'),
    ]),
  blog(2, 'Choosing stills that carry a campaign', 'choosing-stills-that-carry-a-campaign', '2026-10-21',
    'Why we shoot stills and film together, and how to pick the frames that hold a campaign together.', 'cat-fashion', [C.fashion], [
      blk('b1', 'Stills and film should feel like one idea. That starts on set, not in the edit.'),
      blk('b2', 'Pick the frame, then the crop', 'h2'),
      blk('b3', 'We choose hero frames first, then check each one at thumbnail size. If it does not read small, it will not carry a campaign.'),
    ]),
  blog(3, 'What a good brief looks like', 'what-a-good-brief-looks-like', '2026-08-09',
    'Five things that make a brief easy to say yes to, and a shoot easy to run.', 'cat-food', [C.food, C.commercial], [
      blk('c1', 'The best briefs are short. They say who it is for, what should change, and where it will run.'),
      li('c2', 'Audience and goal in one sentence'), li('c3', 'Where it will be seen'), li('c4', 'Must-have shots and hard deadlines'),
    ]),
];

export const demoApps: App[] = [
  { id: 'app1', title: 'Sample App', slug: 'sample-app', summary: 'A short line about what the app does and who it is for.', publishedAt: '2026-01-10T09:00:00Z',
    version: '1.0.0', platform: 'Windows 10 and 11', body: [], guide: [], seo: {} },
];

export const demoAbout: AboutPage = {
  heading: 'We tell stories that *move* people.',
  intro: 'A small team of directors, cinematographers, editors and designers.',
  body: [
    blk('p1', 'We love a tough brief, strong coffee and a great final cut.'),
    blk('p2', 'From commercials to documentaries, we build campaigns that look cohesive across every screen: the film, the stills, the social cut-downs and everything in between.'),
    blk('p3', 'One team from concept to delivery means fewer hand-offs, fewer surprises, and work that feels like it came from one mind.'),
  ],
  image: photo('about', 'The studio team on set'),
  values: [
    { title: 'Small by choice', text: 'Senior people on every job. No pitch team that disappears after the contract.' },
    { title: 'Made for the screen it lands on', text: 'Vertical, square, widescreen: we plan the formats before we roll.' },
    { title: 'Honest schedules', text: 'We tell you what is possible in the time you have, and then deliver it.' },
  ],
  seo: {},
};
export const demoServices: ServicesPage = {
  heading: 'Services', intro: 'So, what is it you actually do? Everything between the brief and the final cut.',
  services: [
    { title: 'Pre-production', text: 'Concept development, scriptwriting, storyboarding and location scouting. The thinking that makes shoot days smooth.', tags: ['Concept', 'Scripts', 'Storyboards', 'Locations', 'Casting'] },
    { title: 'Production', text: 'Cinematography, photography and full production design on set, with crews sized to the job.', tags: ['Direction', 'Cinematography', 'Photography', 'Production design', 'Styling'] },
    { title: 'Post-production', text: 'Editing, colour grading, sound design, VFX and motion graphics, delivered in every format you need.', tags: ['Editing', 'Colour', 'Sound', 'VFX', 'Motion'] },
  ],
  ctaHeading: 'Have a brief in mind?', ctaLabel: 'Start a project', seo: {},
};

/** Homepage in the same raw shape the CMS query returns. */
export const demoHomeRaw = {
  seo: null,
  hero: { headline: 'Less *filler*, More *magic.*', text: 'One reel. Every story. Dive into our showreel to explore the full studio experience.',
    buttonLabel: 'Watch the film', reelUrl: YT[0], bgType: 'image', bgImage: rawImg('hero'), bgVideoUrl: null },
  sections: [
    { _key: 's1', _type: 'featuredBlock', label: 'Featured', ref: 'v3' },
    { _key: 's2', _type: 'carouselBlock', heading: 'Some of our *recent magic*, curated just for you.', source: 'videos', count: 6, layout: 'carousel', button: { label: 'View all videos', target: 'videos' } },
    { _key: 's3', _type: 'panelsBlock', label: 'Our work spans across', panels: [
      { title: 'Commercial', description: 'Got a product and not a lot of time to tell its story? Say no more. We live for that kind of challenge.', image: rawImg('cat-commercial'), button: { label: 'See commercial work', target: 'videos' } },
      { title: 'Fashion', description: 'Texture, movement and attitude. Lookbooks and campaigns shot with a point of view.', image: rawImg('cat-fashion'), button: { label: 'See fashion work', target: 'photos' } },
      { title: 'Food & Culinary', description: 'Always hungry, always shooting. Every plate gets its own moment in the spotlight.', image: rawImg('cat-food'), button: { label: 'See food work', target: 'photos' } },
      { title: 'Hospitality', description: 'Hotels, resorts and restaurants captured the way guests hope to remember them.', image: rawImg('cat-hospitality'), button: { label: 'See hospitality work', target: 'photos' } },
    ] },
    { _key: 's4', _type: 'carouselBlock', heading: 'Fresh from *the journal*.', source: 'blogs', count: 3, layout: 'grid', button: { label: 'Read the blog', target: 'blog' } },
    { _key: 's5', _type: 'introBlock', heading: 'An *end to end* photo and video production house like no other.',
      text: 'Hand over the brief, hand over the trust, and go find a new hobby. We handle the heavy lifting and figure out everything you need for your next blockbuster campaign.',
      stats: [
        { tag: 'Trust', value: '100+', label: 'Happy clients' }, { tag: 'Impact', value: '5K+', label: 'Content pieces produced' },
        { tag: 'Sacrifice', value: '13*', label: 'Cables lost' }, { tag: 'Hoard', value: '50 TB', label: 'Storage consumed' },
        { tag: 'Fitness', value: '4K', label: 'Average steps on production days' },
      ] },
    { _key: 's6', _type: 'logosBlock', logos: ['Northwind', 'Acme Co', 'Brightside', 'Orbit', 'Harbor', 'Pixelcraft', 'Stoneworks', 'Kite', 'Meridian', 'Fern'].map((name) => ({ name })) },
  ],
};
