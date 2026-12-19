/**
 * Fallback text used when the client has not filled in a CMS document yet,
 * so the site never renders blank. Anything entered in the CMS replaces these.
 */
import type { AboutPage, ContactPage, ServicesPage, SiteSettings } from '../lib/types';

export const DEFAULT_SETTINGS: SiteSettings = {
  brand: 'lumen&co',
  name: 'Lumen&Co',
  descriptor: 'Photo & Video Studio',
  description: 'An end-to-end photo and video production house. Commercials, fashion, food and hospitality, from first brief to final cut.',
  nav: [
    { label: 'Home', href: '/', external: false }, { label: 'Videos', href: '/videos/', external: false },
    { label: 'Photos', href: '/photos/', external: false }, { label: 'About', href: '/about/', external: false },
    { label: 'Services', href: '/services/', external: false }, { label: 'Blogs', href: '/blog/', external: false },
    { label: 'Contact', href: '/contact/', external: false },
  ],
  contact: { address: ['12 Studio Lane', 'Your City'], email: 'hello@lumenandco.com', phone: '+00 000 000 000', hours: 'Monday to Saturday, 10:00 a.m. to 7:00 p.m.' },
  socials: [
    { label: 'Instagram', url: 'https://instagram.com/' }, { label: 'YouTube', url: 'https://youtube.com/' }, { label: 'LinkedIn', url: 'https://linkedin.com/' },
  ],
  projectTypes: ['Commercial', 'Fashion', 'Food & Culinary', 'Hospitality', 'Something else'],
};

export const DEFAULT_ABOUT: AboutPage = {
  heading: 'We tell stories that *move* people.',
  body: [], values: [], seo: {},
};
export const DEFAULT_SERVICES: ServicesPage = { heading: 'Services', services: [], seo: {} };
export const DEFAULT_CONTACT: ContactPage = { heading: "Let's talk.", intro: 'Tell us what you are making and when you need it. We reply within two working days.', seo: {} };

export const DEFAULT_HERO = {
  headline: 'Less *filler*, More *magic.*',
  text: 'One reel. Every story. Dive into our showreel to explore the full studio experience.',
  buttonLabel: 'Watch the film',
};
