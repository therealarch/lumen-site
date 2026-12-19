import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Homepage feature',
  type: 'document',
  fields: [
    defineField({
      name: 'featuredPost', title: 'Featured post on the homepage', type: 'reference', to: [{ type: 'post' }],
      description: 'You choose which post is featured. It is not automatically the newest. If left empty, the newest post is shown.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Homepage feature' }) },
});
