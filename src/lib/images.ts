import type { Photo } from './types';
import { sanityImageUrl } from './sanity';
const WIDTHS = [400, 640, 960, 1280, 1800, 2400];

export function photoUrl(p: Photo, width: number, height?: number): string {
  return p.source === 'local' ? p.ref : sanityImageUrl(p.ref, Math.min(width, p.width), height);
}
/** Social-share image (1200x630). */
export const ogUrl = (p: Photo) => (p.source === 'local' ? p.ref : sanityImageUrl(p.ref, 1200, 630));
/** srcset; widths above the original are skipped so images are never upscaled. */
export function photoSrcset(p: Photo): string | undefined {
  if (p.source === 'local') return undefined;
  const ws = WIDTHS.filter((w) => w < p.width);
  ws.push(Math.min(p.width, 2400));
  return [...new Set(ws)].map((w) => `${sanityImageUrl(p.ref, w)} ${w}w`).join(', ');
}
