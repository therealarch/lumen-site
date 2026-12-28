import { defineArrayMember, defineField, defineType } from 'sanity';
import { HomeIcon, CogIcon, UsersIcon, CaseIcon, EnvelopeIcon } from '@sanity/icons';

const HEADING_HELP = 'Put *asterisks* around words to show them in the pixel lettering style.';
const bodyBlock = defineArrayMember({
  type: 'block', styles: [{ title: 'Normal', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Quote', value: 'blockquote' }],
  lists: [{ title: 'Bullets', value: 'bullet' }],
  marks: { decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }], annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [{ name: 'href', type: 'url', title: 'Web address', validation: (r: any) => r.uri({ scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true }) }] }] },
});

export const homePage = defineType({
  name: 'homePage', title: 'Homepage', type: 'document', icon: HomeIcon,
  groups: [{ name: 'hero', title: 'Top banner', default: true }, { name: 'sections', title: 'Page sections' }, { name: 'seo', title: 'SEO' }],
  fields: [
    defineField({ name: 'hero', title: 'Top banner', type: 'object', group: 'hero', options: { collapsible: false }, fields: [
      defineField({ name: 'headline', title: 'Headline', type: 'string', description: HEADING_HELP + ' Example: Less *filler*, More *magic.*', validation: (r) => r.required() }),
      defineField({ name: 'text', title: 'Short text', type: 'text', rows: 3 }),
      defineField({ name: 'buttonLabel', title: 'Button text', type: 'string', initialValue: 'Watch the film' }),
      defineField({ name: 'reelUrl', title: 'Showreel video link', type: 'url', description: 'A YouTube or Gumlet link. The button opens it in a pop-up player. Leave blank to make the button a normal link instead.' }),
      defineField({ name: 'buttonLink', title: 'Button link (if no showreel)', type: 'link', hidden: ({ parent }) => !!parent?.reelUrl }),
      defineField({ name: 'bgType', title: 'Background', type: 'string', initialValue: 'image', options: { layout: 'radio', list: [{ title: 'Image', value: 'image' }, { title: 'Looping video', value: 'video' }] } }),
      defineField({ name: 'bgImage', title: 'Background image', type: 'image', options: { hotspot: true }, description: 'Use the crop/focus tool to choose which part stays visible on phones. If you use a video, this shows while it loads.' }),
      defineField({ name: 'bgVideoFile', title: 'Upload a background video', type: 'file', options: { accept: 'video/mp4,video/webm' }, description: 'Plays silently and loops by itself. Best: an MP4 of 10 to 20 seconds, 1920×1080, under 15 MB, so the page stays fast.', hidden: ({ parent }) => parent?.bgType !== 'video' }),
      defineField({ name: 'bgVideoUrl', title: 'Or use a video link', type: 'url', description: 'A YouTube link, a Gumlet .m3u8 link or a direct .mp4 link. Only used when no video is uploaded above.', hidden: ({ parent }) => parent?.bgType !== 'video' }),
    ] }),
    defineField({
      name: 'sections', title: 'Page sections', type: 'array', group: 'sections',
      description: 'Everything below the top banner. Add, remove and drag to reorder sections however you like.',
      of: ['featuredBlock', 'carouselBlock', 'panelsBlock', 'introBlock', 'logosBlock', 'textBlock', 'ctaBlock'].map((type) => defineArrayMember({ type })),
    }),
    defineField({ name: 'seo', title: 'Search & sharing (SEO)', type: 'seo', group: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Homepage' }) },
});

export const siteSettings = defineType({
  name: 'siteSettings', title: 'Site settings', type: 'document', icon: CogIcon,
  groups: [{ name: 'brand', title: 'Brand', default: true }, { name: 'menu', title: 'Menu' }, { name: 'contact', title: 'Contact & social' }, { name: 'pages', title: 'Page intros' }, { name: 'seo', title: 'Default SEO' }],
  fields: [
    defineField({ name: 'siteName', title: 'Business name', type: 'string', group: 'brand', initialValue: 'River Street Pictures', validation: (r) => r.required() }),
    defineField({ name: 'logo', title: 'Logo image (optional)', type: 'image', group: 'brand', description: 'Leave empty to use the River Street Pictures logo. To replace it, upload a black logo with a transparent background.' }),
    defineField({ name: 'descriptor', title: 'Tagline', type: 'string', group: 'brand', initialValue: 'Photo & Video Studio', description: 'Used in the browser tab title on the homepage.' }),
    defineField({ name: 'nav', title: 'Menu items', type: 'array', group: 'menu', description: 'The links in the slide-out menu. Drag to reorder.', of: [defineArrayMember({ type: 'link' })] }),
    defineField({ name: 'contact', title: 'Contact details', type: 'object', group: 'contact', fields: [
      defineField({ name: 'address', title: 'Address', type: 'text', rows: 3 }),
      defineField({ name: 'email', title: 'Email', type: 'string', validation: (r) => r.required().email() }),
      defineField({ name: 'phone', title: 'Phone', type: 'string' }),
      defineField({ name: 'hours', title: 'Opening hours', type: 'string' }),
    ] }),
    defineField({ name: 'socials', title: 'Social links', type: 'array', group: 'contact', of: [defineArrayMember({ type: 'object', name: 'social', fields: [
      defineField({ name: 'label', title: 'Name', type: 'string', description: 'e.g. Instagram' }),
      defineField({ name: 'url', title: 'Web address', type: 'url', validation: (r) => r.uri({ scheme: ['http', 'https'] }) }),
    ], preview: { select: { title: 'label', subtitle: 'url' } } })] }),
    defineField({ name: 'projectTypes', title: 'Contact form: project types', type: 'array', group: 'contact', of: [{ type: 'string' }], description: 'The options in the "Project type" dropdown on the Contact page.' }),
    defineField({ name: 'footerNote', title: 'Footer note', type: 'string', group: 'contact', description: 'Shown after the © line. Leave blank for "All rights reserved."' }),
    defineField({ name: 'intros', title: 'Intro lines', type: 'object', group: 'pages', description: 'The line under the heading on each of these pages.', fields: [
      defineField({ name: 'videos', title: 'Videos page', type: 'string', initialValue: 'Moving pictures, for big screens and small, vertical and wide.' }),
      defineField({ name: 'photos', title: 'Photos page', type: 'string', initialValue: 'Single frames that say it all.' }),
      defineField({ name: 'blog', title: 'Blog page', type: 'string', initialValue: 'Notes from the road: how the work gets made.' }),
      defineField({ name: 'apps', title: 'Apps page', type: 'string', initialValue: 'Small tools from the studio, ready to download.' }),
    ] }),
    defineField({ name: 'description', title: 'Default description for Google', type: 'text', rows: 3, group: 'seo', description: 'Used on any page that has no description of its own.' }),
    defineField({ name: 'defaultSeoImage', title: 'Default sharing image', type: 'image', group: 'seo', description: 'Used when a page is shared and has no image of its own. Best at 1200×630.' }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});

export const aboutPage = defineType({
  name: 'aboutPage', title: 'About page', type: 'document', icon: UsersIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', description: HEADING_HELP, validation: (r) => r.required() }),
    defineField({ name: 'intro', title: 'Intro line', type: 'string' }),
    defineField({ name: 'body', title: 'Story', type: 'array', of: [bodyBlock] }),
    defineField({ name: 'image', title: 'Photo', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })] }),
    defineField({ name: 'values', title: 'What we stand for', type: 'array', of: [defineArrayMember({ type: 'object', name: 'value', fields: [
      defineField({ name: 'title', title: 'Title', type: 'string' }), defineField({ name: 'text', title: 'Text', type: 'text', rows: 2 }),
    ], preview: { select: { title: 'title', subtitle: 'text' } } })] }),
    defineField({ name: 'seo', title: 'Search & sharing (SEO)', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'About page' }) },
});

export const servicesPage = defineType({
  name: 'servicesPage', title: 'Services page', type: 'document', icon: CaseIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', initialValue: 'Services' }),
    defineField({ name: 'intro', title: 'Intro line', type: 'string' }),
    defineField({ name: 'services', title: 'Services', type: 'array', of: [defineArrayMember({ type: 'object', name: 'service', fields: [
      defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required() }),
      defineField({ name: 'text', title: 'Description', type: 'text', rows: 3 }),
      defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    ], preview: { select: { title: 'title', subtitle: 'text' } } })] }),
    defineField({ name: 'ctaHeading', title: 'Bottom heading', type: 'string', initialValue: 'Have a brief in mind?' }),
    defineField({ name: 'ctaLabel', title: 'Bottom button text', type: 'string', initialValue: 'Start a project' }),
    defineField({ name: 'seo', title: 'Search & sharing (SEO)', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Services page' }) },
});

export const contactPage = defineType({
  name: 'contactPage', title: 'Contact page', type: 'document', icon: EnvelopeIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', initialValue: "Let's talk." }),
    defineField({ name: 'intro', title: 'Intro text', type: 'text', rows: 3 }),
    defineField({ name: 'seo', title: 'Search & sharing (SEO)', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Contact page' }) },
});
