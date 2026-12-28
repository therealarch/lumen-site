import type { Link } from './types';

/** Pages an editor can pick from a dropdown. */
export const PAGE_TARGETS: Record<string, string> = {
  home: '/', videos: '/videos/', photos: '/photos/', blog: '/blog/', apps: '/apps/',
  about: '/about/', services: '/services/', contact: '/contact/',
};

export function toLink(raw: any): Link | undefined {
  if (!raw) return undefined;
  const target = raw.target as string | undefined;
  const custom = (raw.customUrl as string | undefined)?.trim();
  const href = target === 'custom' ? custom : target ? PAGE_TARGETS[target] : custom;
  if (!href) return undefined;
  return { label: raw.label || undefined, href, external: /^(https?:|mailto:|tel:)/.test(href) };
}

/** Turns "Less *filler*, More *magic.*" into HTML with the starred words in italic serif. */
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
export const richHtml = (s = '') => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
