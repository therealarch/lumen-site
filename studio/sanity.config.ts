import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { HomeIcon, CogIcon, PlayIcon, ImagesIcon, DocumentTextIcon, TagIcon, UsersIcon, CaseIcon, EnvelopeIcon, DocumentsIcon, DownloadIcon } from '@sanity/icons';
import { schemaTypes, SINGLETONS } from './schemaTypes';
import { loadContentTool } from './tools/loadContent';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID!;
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'default',
  title: 'River Street Pictures',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) => {
        const single = (id: string, title: string, icon: any) =>
          S.listItem().id(id).title(title).icon(icon).child(S.document().schemaType(id).documentId(id).title(title));
        const list = (type: string, title: string, icon: any) =>
          S.listItem().title(title).icon(icon).schemaType(type).child(S.documentTypeList(type).title(title));
        return S.list().title('Your website').items([
          single('homePage', 'Homepage', HomeIcon),
          S.divider(),
          list('video', 'Videos', PlayIcon),
          list('photoAlbum', 'Photos', ImagesIcon),
          list('blog', 'Blog posts', DocumentTextIcon),
          list('app', 'Apps', DownloadIcon),
          list('category', 'Categories', TagIcon),
          S.divider(),
          S.listItem().title('Other pages').icon(DocumentsIcon).child(S.list().title('Other pages').items([
            single('aboutPage', 'About', UsersIcon), single('servicesPage', 'Services', CaseIcon), single('contactPage', 'Contact', EnvelopeIcon),
          ])),
          single('siteSettings', 'Site settings', CogIcon),
        ]);
      },
    }),
  ],
  tools: (prev) => [...prev, loadContentTool],
  schema: {
    types: schemaTypes,
    // Single-copy documents can't be created from the "New" menu.
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    // ...and can't be deleted or duplicated.
    actions: (input, { schemaType }) => (SINGLETONS.includes(schemaType) ? input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action)) : input),
  },
});
