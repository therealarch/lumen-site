import { defineField, defineType } from 'sanity';

export const PAGE_OPTIONS = [
  { title: 'Home', value: 'home' }, { title: 'Videos', value: 'videos' }, { title: 'Photos', value: 'photos' },
  { title: 'Blogs', value: 'blog' }, { title: 'Apps', value: 'apps' }, { title: 'About', value: 'about' }, { title: 'Services', value: 'services' },
  { title: 'Contact', value: 'contact' }, { title: 'Another link…', value: 'custom' },
];

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Text', type: 'string', description: 'The words shown on the button or menu item.' }),
    defineField({ name: 'target', title: 'Goes to', type: 'string', options: { list: PAGE_OPTIONS }, initialValue: 'home' }),
    defineField({
      name: 'customUrl', title: 'Link address', type: 'string', description: 'A full web address (https://…), an email (mailto:you@example.com) or a path on this site (/videos/my-film/).',
      hidden: ({ parent }) => parent?.target !== 'custom',
      validation: (r) => r.custom((v, ctx) => ((ctx.parent as any)?.target === 'custom' && !v ? 'Enter a link address.' : true)),
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'target' } },
});
