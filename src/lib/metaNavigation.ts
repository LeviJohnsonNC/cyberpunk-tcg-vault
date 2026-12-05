export const metaViews = [
  { id: 'overview', label: 'Overview' },
  { id: 'results', label: 'Tournament Results' },
  { id: 'guides', label: 'Deck Guides' },
] as const;

type MetaView = (typeof metaViews)[number]['id'] | 'rules';
type MetaFilters = { week?: string; crew?: string; guide?: string; section?: 'decklist'; q?: string; colours?: string };

export function readMetaView(params: URLSearchParams): MetaView {
  const view = params.get('view');
  return view === 'rules' ? view : metaViews.find(({ id }) => id === view)?.id ?? 'overview';
}

export function metaHref(view: MetaView = 'overview', filters: MetaFilters = {}) {
  const params = new URLSearchParams();
  if (view !== 'overview') params.set('view', view);
  for (const [name, value] of Object.entries(filters)) {
    if (value) params.set(name, value);
  }
  return `#/meta${params.size ? `?${params}` : ''}`;
}

export function openMetaHref(href: string) {
  window.location.hash = href;
}

export function replaceMetaFilters(href: string) {
  if (window.location.hash === href) return;
  window.history.replaceState(window.history.state, '', href);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export const vaultBuildHref = '#/builder?mode=vault';
