import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

const env = (key: string): string => ((import.meta as any).env?.[key] as string | undefined) ?? process.env[key] ?? '';

export const projectId = env('SANITY_PROJECT_ID');
export const dataset = env('SANITY_DATASET') || 'production';
/** No Sanity project configured → the site renders built-in sample content. */
export const isDemo = !projectId;

export const client = isDemo ? null : createClient({
  projectId, dataset, apiVersion: '2025-02-19',
  useCdn: false, perspective: 'published', token: env('SANITY_READ_TOKEN') || undefined,
});
const builder = isDemo ? null : createImageUrlBuilder({ projectId, dataset });

export function sanityImageUrl(ref: string, width: number, height?: number): string {
  if (!builder) return '';
  let b = builder.image(ref).width(width).auto('format').quality(80);
  if (height) b = b.height(height).fit('crop');
  return b.url();
}
