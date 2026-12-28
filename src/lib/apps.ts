import type { App } from './types';

/** "Version 1.2.0 · Windows 10 and 11 · 12 MB", leaving out anything not filled in. */
export const appFacts = (a: App) => [a.version && `Version ${a.version}`, a.platform, a.download?.size].filter(Boolean).join(' · ');

/** Splits a text at its sub-headings: [{ title, blocks }]. Text before the first one has no title. */
export function splitParts(blocks: any[]): { title?: string; blocks: any[] }[] {
  const parts: { title?: string; blocks: any[] }[] = [];
  for (const b of blocks) {
    if (b._type === 'block' && (b.style === 'h2' || b.style === 'h3')) parts.push({ title: (b.children ?? []).map((c: any) => c.text).join(''), blocks: [] });
    else { if (!parts.length) parts.push({ blocks: [] }); parts[parts.length - 1].blocks.push(b); }
  }
  return parts;
}
