import { defineArrayMember, defineField, defineType } from 'sanity';
import { BlockContentIcon, ImagesIcon, TextIcon, UlistIcon, StarIcon, TagIcon, BillIcon, PlayIcon } from '@sanity/icons';

const HEADING_HELP = 'Put *asterisks* around words to show them in the pixel lettering style, e.g. Some of our *recent magic*.';
const refs = [{ type: 'video' }, { type: 'photoAlbum' }, { type: 'blog' }];

export const featuredBlock = defineType({
  name: 'featuredBlock', title: 'One big featured item', type: 'object', icon: StarIcon,
  description: 'Highlights ONE video, photo project or blog post. You choose which; it is not automatic.',
  fields: [
    defineField({ name: 'label', title: 'Small label above', type: 'string', initialValue: 'Featured' }),
    defineField({ name: 'item', title: 'Item to feature', type: 'reference', to: refs, validation: (r) => r.required() }),
  ],
  preview: { select: { title: 'item.title', subtitle: 'label' }, prepare: ({ title, subtitle }) => ({ title: title ?? 'Pick an item', subtitle: `Featured item${subtitle ? ' · ' + subtitle : ''}` }) },
});

export const carouselBlock = defineType({
  name: 'carouselBlock', title: 'Row of work (swipe or grid)', type: 'object', icon: PlayIcon,
  description: 'Shows videos, photo projects or blog posts, either hand-picked or automatically the newest.',
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', description: HEADING_HELP }),
    defineField({
      name: 'source', title: 'What to show', type: 'string', initialValue: 'videos',
      options: { layout: 'radio', list: [
        { title: 'Newest videos (automatic)', value: 'videos' }, { title: 'Newest photo projects (automatic)', value: 'albums' },
        { title: 'Newest blog posts (automatic)', value: 'blogs' }, { title: 'I will pick them myself', value: 'manual' },
      ] },
    }),
    defineField({ name: 'count', title: 'How many', type: 'number', initialValue: 6, validation: (r) => r.min(1).max(12), hidden: ({ parent }) => parent?.source === 'manual' }),
    defineField({ name: 'items', title: 'Pick items (in the order to show)', type: 'array', of: [defineArrayMember({ type: 'reference', to: refs })], hidden: ({ parent }) => parent?.source !== 'manual' }),
    defineField({ name: 'layout', title: 'Layout', type: 'string', initialValue: 'carousel', options: { layout: 'radio', list: [{ title: 'Swipeable row', value: 'carousel' }, { title: 'Grid', value: 'grid' }] } }),
    defineField({ name: 'button', title: 'Button under the row (optional)', type: 'link' }),
  ],
  preview: { select: { title: 'heading', source: 'source' }, prepare: ({ title, source }) => ({ title: title?.replace(/\*/g, '') || 'Row of work', subtitle: `Row · ${source === 'manual' ? 'hand-picked' : 'newest ' + source}` }) },
});

export const panelsBlock = defineType({
  name: 'panelsBlock', title: 'Full-screen panels', type: 'object', icon: ImagesIcon,
  description: 'Large image panels, one per area of work, each with a title, text and button.',
  fields: [
    defineField({ name: 'label', title: 'Small label above', type: 'string', initialValue: 'Our work spans across' }),
    defineField({
      name: 'panels', title: 'Panels', type: 'array', validation: (r) => r.min(1),
      of: [defineArrayMember({
        type: 'object', name: 'panel',
        fields: [
          defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'description', title: 'Short text', type: 'text', rows: 3 }),
          defineField({ name: 'image', title: 'Background image', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })] }),
          defineField({ name: 'button', title: 'Button', type: 'link' }),
        ],
        preview: { select: { title: 'title', media: 'image' } },
      })],
    }),
  ],
  preview: { select: { panels: 'panels' }, prepare: ({ panels }) => ({ title: 'Full-screen panels', subtitle: `${(panels ?? []).length} panels` }) },
});

export const introBlock = defineType({
  name: 'introBlock', title: 'Intro with numbers', type: 'object', icon: BillIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', description: HEADING_HELP }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
    defineField({
      name: 'stats', title: 'Numbers', type: 'array',
      description: 'Counts up as visitors scroll. Include symbols like 100+, 5K+ or 50 TB.',
      of: [defineArrayMember({
        type: 'object', name: 'stat',
        fields: [
          defineField({ name: 'tag', title: 'Small tag', type: 'string' }),
          defineField({ name: 'value', title: 'Number', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'label', title: 'Label', type: 'string', validation: (r) => r.required() }),
        ],
        preview: { select: { title: 'value', subtitle: 'label' } },
      })],
    }),
  ],
  preview: { select: { title: 'heading' }, prepare: ({ title }) => ({ title: title?.replace(/\*/g, '') || 'Intro', subtitle: 'Intro with numbers' }) },
});

export const logosBlock = defineType({
  name: 'logosBlock', title: 'Scrolling client names or logos', type: 'object', icon: TagIcon,
  fields: [
    defineField({
      name: 'logos', title: 'Clients', type: 'array', description: 'Add a name, or upload a logo (a white or transparent PNG/SVG looks best).',
      of: [defineArrayMember({
        type: 'object', name: 'client',
        fields: [
          defineField({ name: 'name', title: 'Name', type: 'string' }),
          defineField({ name: 'logo', title: 'Logo (optional)', type: 'image' }),
        ],
        preview: { select: { title: 'name', media: 'logo' } },
      })],
    }),
  ],
  preview: { select: { logos: 'logos' }, prepare: ({ logos }) => ({ title: 'Scrolling clients', subtitle: `${(logos ?? []).length} clients` }) },
});

export const textBlock = defineType({
  name: 'textBlock', title: 'Heading and text', type: 'object', icon: TextIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', description: HEADING_HELP }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
    defineField({ name: 'button', title: 'Button (optional)', type: 'link' }),
  ],
  preview: { select: { title: 'heading' }, prepare: ({ title }) => ({ title: title?.replace(/\*/g, '') || 'Text', subtitle: 'Heading and text' }) },
});

export const ctaBlock = defineType({
  name: 'ctaBlock', title: 'Call to action', type: 'object', icon: BlockContentIcon,
  fields: [
    defineField({ name: 'heading', title: 'Heading', type: 'string', description: HEADING_HELP, validation: (r) => r.required() }),
    defineField({ name: 'button', title: 'Button', type: 'link' }),
  ],
  preview: { select: { title: 'heading' }, prepare: ({ title }) => ({ title: title?.replace(/\*/g, '') || 'Call to action', subtitle: 'Call to action' }) },
});

export const homeBlocks = [featuredBlock, carouselBlock, panelsBlock, introBlock, logosBlock, textBlock, ctaBlock];
