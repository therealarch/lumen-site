import { defineArrayMember, defineField, defineType } from 'sanity';
import { PlayIcon, ImagesIcon, DocumentTextIcon, TagIcon } from '@sanity/icons';

const SUPPORTED_VIDEO = /(youtu\.be\/|youtube(-nocookie)?\.com\/|gumlet\.|\.mp4(\?|$)|\.webm(\?|$)|\.m3u8(\?|$))/i;
export const videoLinkRule = (r: any) =>
  r.uri({ scheme: ['http', 'https'] }).custom((v?: string) => (!v || SUPPORTED_VIDEO.test(v) ? true : 'Use a YouTube or Gumlet link (or a direct .mp4 / .m3u8 file).'));

const slugField = defineField({
  name: 'slug', title: 'Web address ending', type: 'slug', options: { source: 'title', maxLength: 80 },
  description: 'Click Generate. This becomes the page address, e.g. /videos/summer-spot/. Avoid changing it after publishing.',
  validation: (r) => r.required(),
});
const dateField = defineField({
  name: 'publishedAt', title: 'Publication date', type: 'datetime', initialValue: () => new Date().toISOString(),
  description: 'A future date keeps it hidden until that day (the site picks it up by itself).', validation: (r) => r.required(),
});
const categoriesField = defineField({
  name: 'categories', title: 'Categories', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
  description: 'Used for the filter buttons. Create new ones under Categories in the left menu.', validation: (r) => r.unique(),
});
const seoField = defineField({ name: 'seo', title: 'Search & sharing (SEO)', type: 'seo' });

export const video = defineType({
  name: 'video', title: 'Video', type: 'document', icon: PlayIcon,
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required().max(90) }),
    slugField,
    defineField({ name: 'videoUrl', title: 'Video link', type: 'url', validation: videoLinkRule,
      description: 'Paste a YouTube link (watch, youtu.be or Shorts), a Gumlet link (play.gumlet.io/embed/… or the .m3u8 link), or a direct .mp4.' }),
    defineField({ name: 'thumbnail', title: 'Thumbnail image', type: 'image', options: { hotspot: true },
      description: 'Optional for YouTube (its own thumbnail is used). Recommended for Gumlet and .mp4 videos. Best at 16:9.',
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })] }),
    defineField({ name: 'client', title: 'Client', type: 'string' }),
    dateField,
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 5, description: 'Press Enter twice to start a new paragraph.' }),
    categoriesField, seoField,
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', date: 'publishedAt', media: 'thumbnail', client: 'client' },
    prepare: ({ title, date, media, client }) => ({ title, media, subtitle: [client, date && new Date(date).toLocaleDateString('en-GB')].filter(Boolean).join(' · ') }) },
});

export const photoAlbum = defineType({
  name: 'photoAlbum', title: 'Photo project', type: 'document', icon: ImagesIcon,
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required().max(90) }),
    slugField, dateField,
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 5, validation: (r) => r.required(), description: 'Press Enter twice to start a new paragraph.' }),
    defineField({
      name: 'images', title: 'Photos', type: 'array', description: 'Upload as many as you like (drag several in at once). Tick "Use as featured photo" on the one that should represent this project on cards and the homepage. If none is ticked, the first photo is used.',
      of: [defineArrayMember({
        type: 'image', options: { hotspot: true },
        fields: [
          defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the photo for people using screen readers. Also helps Google Images.' }),
          defineField({ name: 'isFeatured', title: 'Use as featured photo', type: 'boolean', initialValue: false }),
        ],
        preview: { select: { media: 'asset', alt: 'alt', featured: 'isFeatured' }, prepare: ({ media, alt, featured }) => ({ title: alt || 'Photo', subtitle: featured ? '★ Featured photo' : '', media }) },
      })],
      validation: (r) => r.min(1).custom((imgs?: { isFeatured?: boolean }[]) => ((imgs ?? []).filter((i) => i.isFeatured).length > 1 ? 'Only one photo can be the featured photo.' : true)),
    }),
    categoriesField, seoField,
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', date: 'publishedAt', images: 'images' },
    prepare: ({ title, date, images }) => {
      const imgs = (images ?? []) as { isFeatured?: boolean }[];
      return { title, subtitle: `${imgs.length} photos${date ? ' · ' + new Date(date).toLocaleDateString('en-GB') : ''}`, media: (imgs.find((i) => i.isFeatured) ?? imgs[0]) as never };
    } },
});

export const blog = defineType({
  name: 'blog', title: 'Blog post', type: 'document', icon: DocumentTextIcon,
  groups: [{ name: 'write', title: 'Write', default: true }, { name: 'seo', title: 'SEO & sharing' }],
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'write', validation: (r) => r.required().max(110) }),
    { ...slugField, group: 'write' },
    { ...dateField, group: 'write' },
    defineField({ name: 'author', title: 'Author', type: 'string', group: 'write' }),
    defineField({ name: 'excerpt', title: 'Short summary', type: 'text', rows: 3, group: 'write', description: 'One or two sentences. Shown on cards and used for Google if no SEO description is set.', validation: (r) => r.required().max(200) }),
    defineField({ name: 'cover', title: 'Cover image', type: 'image', group: 'write', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })] }),
    defineField({
      name: 'body', title: 'Article', type: 'array', group: 'write',
      description: 'Write like in a document. Use the + button to add a photo or a video (YouTube or Gumlet link).',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Normal text', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Sub-heading', value: 'h3' }, { title: 'Quote', value: 'blockquote' }],
          lists: [{ title: 'Bullets', value: 'bullet' }, { title: 'Numbered', value: 'number' }],
          marks: { decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
            annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [{ name: 'href', type: 'url', title: 'Web address', validation: (r: any) => r.uri({ scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true }) }] }] },
        }),
        defineArrayMember({ type: 'image', title: 'Photo', options: { hotspot: true }, fields: [
          defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the photo for screen readers and Google.' }),
          defineField({ name: 'caption', title: 'Caption', type: 'string' }),
        ] }),
        defineArrayMember({ type: 'object', name: 'videoEmbed', title: 'Video (YouTube or Gumlet)', icon: PlayIcon, fields: [
          defineField({ name: 'url', title: 'Video link', type: 'url', validation: (r) => videoLinkRule(r).required() }),
          defineField({ name: 'caption', title: 'Caption', type: 'string' }),
        ], preview: { select: { title: 'caption', subtitle: 'url' }, prepare: ({ title, subtitle }) => ({ title: title || 'Video', subtitle }) } }),
      ],
    }),
    { ...categoriesField, group: 'write' },
    { ...seoField, group: 'seo', options: { collapsible: false } },
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', date: 'publishedAt', media: 'cover' }, prepare: ({ title, date, media }) => ({ title, media, subtitle: date ? new Date(date).toLocaleDateString('en-GB') : 'No date' }) },
});

export const category = defineType({
  name: 'category', title: 'Category', type: 'document', icon: TagIcon,
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address ending', type: 'slug', options: { source: 'title', maxLength: 60 }, validation: (r) => r.required(), description: 'Click Generate.' }),
    defineField({ name: 'description', title: 'Short description', type: 'text', rows: 2 }),
    defineField({ name: 'order', title: 'Order', type: 'number', description: 'Lower numbers come first in lists.' }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'description' } },
});
