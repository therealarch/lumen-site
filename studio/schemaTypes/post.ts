import { defineArrayMember, defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  groups: [{ name: 'content', title: 'Content', default: true }, { name: 'images', title: 'Images' }],
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'content', validation: (r) => r.required().max(90) }),
    defineField({
      name: 'slug', title: 'URL name', type: 'slug', group: 'content',
      description: 'Click Generate. This becomes the web address of the post.',
      options: { source: 'title', maxLength: 80 }, validation: (r) => r.required(),
    }),
    defineField({
      name: 'publishedAt', title: 'Publication date', type: 'datetime', group: 'content',
      description: 'Posts with a future date stay hidden until that date (after the next site rebuild).',
      initialValue: () => new Date().toISOString(), validation: (r) => r.required(),
    }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 6, group: 'content', description: 'Press Enter twice to start a new paragraph.', validation: (r) => r.required() }),
    defineField({
      name: 'categories', title: 'Categories', type: 'array', group: 'content',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
      validation: (r) => r.min(1).unique(),
    }),
    defineField({ name: 'videoUrl', title: 'Film link (optional)', type: 'url', group: 'content', description: 'A YouTube or Vimeo link. Adds a "Watch the film" button.', validation: (r) => r.uri({ scheme: ['http', 'https'] }) }),
    defineField({
      name: 'images', title: 'Images', type: 'array', group: 'images',
      description: 'Upload as many as you like. Tick "Use as featured image" on the one that should represent this post on cards and the homepage. If none is ticked, the first image is used.',
      of: [defineArrayMember({
        type: 'image', options: { hotspot: true },
        fields: [
          defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the image for people using screen readers.' }),
          defineField({ name: 'isFeatured', title: 'Use as featured image', type: 'boolean', initialValue: false }),
        ],
        preview: { select: { media: 'asset', alt: 'alt', featured: 'isFeatured' }, prepare: ({ media, alt, featured }) => ({ title: alt || 'Image', subtitle: featured ? '★ Featured image' : '', media }) },
      })],
      validation: (r) => r.min(1).custom((imgs?: { isFeatured?: boolean }[]) =>
        (imgs ?? []).filter((i) => i.isFeatured).length > 1 ? 'Only one image can be the featured image.' : true),
    }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', date: 'publishedAt', images: 'images' },
    prepare: ({ title, date, images }) => {
      const imgs = (images ?? []) as { isFeatured?: boolean; asset?: unknown }[];
      const cover = imgs.find((i) => i.isFeatured) ?? imgs[0];
      return { title, subtitle: date ? new Date(date).toLocaleDateString('en-GB') : 'No date', media: cover as never };
    },
  },
});
