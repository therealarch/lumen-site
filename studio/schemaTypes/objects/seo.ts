import { defineField, defineType } from 'sanity';

export const seo = defineType({
  name: 'seo',
  title: 'Search & sharing (SEO)',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  description: 'Optional. Leave blank and the page title, description and image are used automatically.',
  fields: [
    defineField({ name: 'title', title: 'Search title', type: 'string', description: 'What appears as the blue link on Google. Aim for under 60 characters.', validation: (r) => r.max(60).warning('Over 60 characters may be cut off on Google.') }),
    defineField({ name: 'description', title: 'Search description', type: 'text', rows: 3, description: 'The grey text under the link on Google. Aim for 120–160 characters.', validation: (r) => r.max(160).warning('Over 160 characters may be cut off on Google.') }),
    defineField({ name: 'image', title: 'Sharing image', type: 'image', options: { hotspot: true }, description: 'Shown when the page is shared on WhatsApp, Facebook, LinkedIn etc. Best at 1200×630.' }),
    defineField({ name: 'noIndex', title: 'Hide from search engines', type: 'boolean', initialValue: false, description: 'Turn on only for pages that should not appear on Google.' }),
  ],
});
