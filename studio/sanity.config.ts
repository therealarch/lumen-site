import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID!;
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

// These document types exist exactly once and cannot be created/deleted from the "New" menu.
const SINGLETONS = ['siteSettings'];

export default defineConfig({
  name: 'default',
  title: 'Lumen&Co Studio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem().title('Posts').schemaType('post').child(S.documentTypeList('post').title('Posts')),
            S.listItem().title('Categories').schemaType('category').child(S.documentTypeList('category').title('Categories')),
            S.divider(),
            S.listItem().title('Homepage feature').id('siteSettings')
              .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Homepage feature')),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    actions: (input, { schemaType }) =>
      SINGLETONS.includes(schemaType) ? input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action)) : input,
  },
});
