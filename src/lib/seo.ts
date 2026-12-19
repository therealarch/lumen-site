export const abs = (site: URL | undefined, path: string) => new URL(path, site).toString();
export const breadcrumbs = (site: URL | undefined, trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(site, t.path) })),
});
/** First sentence-ish chunk for meta descriptions. */
export const snippet = (s = '', n = 155) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
};
