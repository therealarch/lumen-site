import type { App } from './types';

/** "Version 1.2.0 · Windows 10 and 11 · 12 MB", leaving out anything not filled in. */
export const appFacts = (a: App) => [a.version && `Version ${a.version}`, a.platform, a.download?.size].filter(Boolean).join(' · ');
