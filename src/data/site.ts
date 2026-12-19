/**
 * STATIC CONTENT: edited in code, deliberately independent of the CMS.
 * Posts, categories and the homepage feature live in Sanity; everything below does not.
 */
export const site = {
  brand: 'lumen&co',
  name: 'Lumen&Co',
  descriptor: 'Photo & Video Studio',
  description: 'An end-to-end photo and video production house. Commercials, fashion, food and hospitality, from first brief to final cut.',
  nav: [
    { label: 'Home', href: '/' }, { label: 'Work', href: '/work/' }, { label: 'About', href: '/about/' },
    { label: 'Services', href: '/services/' }, { label: 'Contact', href: '/contact/' },
  ],
  hero: {
    poster: '/placeholder/hero.jpg', posterSize: { width: 2000, height: 1125 },
    video: '',   // e.g. '/media/showreel.mp4' (muted, looping) placed in /public/media/
    reelUrl: '', // e.g. a Vimeo/YouTube link. Empty → button opens /work/
    headline: ['Less ', 'filler', ', More ', 'magic.'], // odd indexes render in italic serif
    buttonLabel: 'Watch the film',
    text: 'One reel. Every story. Dive into our showreel to explore the full studio experience.',
  },
  recent: { heading: ['Some of our ', 'recent magic', ', curated just for you.'] },
  spans: { label: 'Our work spans across' },
  intro: {
    heading: ['An ', 'end to end', ' photo and video production house like no other.'],
    text: 'Hand over the brief, hand over the trust, and go find a new hobby. We handle the heavy lifting and figure out everything you need for your next blockbuster campaign.',
  },
  stats: [
    { tag: 'Trust', value: '100+', label: 'Happy clients' },
    { tag: 'Impact', value: '5K+', label: 'Content pieces produced' },
    { tag: 'Sacrifice', value: '13*', label: 'Cables lost' },
    { tag: 'Hoard', value: '50 TB', label: 'Storage consumed' },
    { tag: 'Fitness', value: '4K', label: 'Average steps on production days' },
  ],
  // Text wordmarks as placeholders. For real logos drop SVGs in /public/clients/ and add logo: '/clients/x.svg'.
  clients: [
    { name: 'Northwind' }, { name: 'Acme Co' }, { name: 'Brightside' }, { name: 'Orbit' }, { name: 'Harbor' },
    { name: 'Pixelcraft' }, { name: 'Stoneworks' }, { name: 'Kite' }, { name: 'Meridian' }, { name: 'Fern' },
  ] as { name: string; logo?: string }[],
  about: {
    heading: ['We tell stories that ', 'move', ' people.'],
    image: { src: '/placeholder/about.jpg', width: 1400, height: 1750, alt: 'The studio team on set' },
    paragraphs: [
      'We are a small team of directors, cinematographers, editors and designers. We love a tough brief, strong coffee and a great final cut.',
      'From commercials to documentaries, we build campaigns that look cohesive across every screen: the film, the stills, the social cut-downs and everything in between.',
      'One team from concept to delivery means fewer hand-offs, fewer surprises, and work that feels like it came from one mind.',
    ],
    values: [
      { title: 'Small by choice', text: 'Senior people on every job. No pitch team that disappears after the contract.' },
      { title: 'Made for the screen it lands on', text: 'Vertical, square, widescreen: we plan the formats before we roll.' },
      { title: 'Honest schedules', text: 'We tell you what is possible in the time you have, and then deliver it.' },
    ],
  },
  services: [
    { title: 'Pre-production', text: 'Concept development, scriptwriting, storyboarding and location scouting. The thinking that makes shoot days smooth.', tags: ['Concept', 'Scripts', 'Storyboards', 'Locations', 'Casting'] },
    { title: 'Production', text: 'Cinematography, photography and full production design on set, with crews sized to the job.', tags: ['Direction', 'Cinematography', 'Photography', 'Production design', 'Styling'] },
    { title: 'Post-production', text: 'Editing, colour grading, sound design, VFX and motion graphics, delivered in every format you need.', tags: ['Editing', 'Colour', 'Sound', 'VFX', 'Motion'] },
  ],
  contact: {
    address: ['12 Studio Lane', 'Your City'], email: 'hello@lumenandco.com', phone: '+00 000 000 000',
    hours: 'Monday to Saturday, 10:00 a.m. to 7:00 p.m.',
    projectTypes: ['Commercial', 'Fashion', 'Food & Culinary', 'Hospitality', 'Something else'],
  },
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' }, { label: 'Vimeo', href: 'https://vimeo.com/' }, { label: 'LinkedIn', href: 'https://linkedin.com/' },
  ],
};
