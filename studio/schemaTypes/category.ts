import { defineField, defineType } from 'sanity';

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'URL name', type: 'slug', options: { source: 'title', maxLength: 60 }, validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Short description', type: 'text', rows: 3, description: 'Shown on the homepage panel for this category.' }),
    defineField({
      name: 'cover', title: 'Homepage panel image', type: 'image', options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
    defineField({ name: 'showOnHome', title: 'Show as a panel on the homepage', type: 'boolean', initialValue: true }),
    defineField({ name: 'order', title: 'Order', type: 'number', description: 'Lower numbers appear first.' }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', media: 'cover' } },
});
