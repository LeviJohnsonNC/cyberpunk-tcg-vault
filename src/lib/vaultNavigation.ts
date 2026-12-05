import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { readMetaView } from './metaNavigation';
import { asPlayMode, type PlayModeId } from './playNavigation';

export const TABS = [
  { id: 'collection', label: 'Collection' },
  { id: 'prices', label: 'Price Book' },
  { id: 'builder', label: 'Deck Builder' },
  { id: 'play', label: 'Play' },
  { id: 'meta', label: 'Meta' },
  { id: 'add', label: 'Add Cards' },
] as const;
export type PrimaryTab = (typeof TABS)[number]['id'];
export type TabId = PrimaryTab | 'about' | 'upgrade' | 'shared';
type Route = { tab: TabId; deck?: string; match?: string; playMode?: PlayModeId; metaQuery?: string; vaultBuild?: boolean };

const readHash = (): Route => {
  const [path, query] = window.location.hash.replace(/^#\/?/, '').split('?');
  const tab = path === 'about' || path === 'upgrade' || path === 'shared'
    ? path : TABS.find((item) => item.id === path)?.id ?? 'collection';
  const params = new URLSearchParams(query);
  return {
    tab, deck: params.get('deck') ?? undefined,
    match: tab === 'play' ? params.get('match') ?? undefined : undefined,
    playMode: tab === 'play' ? asPlayMode(params.get('mode')) : undefined,
    metaQuery: tab === 'meta' ? params.toString() : undefined,
    vaultBuild: tab === 'builder' && !params.has('deck') && params.get('mode') === 'vault',
  };
};

function screenKey({ tab, playMode, metaQuery, vaultBuild }: Route) {
  if (tab === 'meta') {
    const params = new URLSearchParams(metaQuery);
    const view = readMetaView(params);
    const detail = view === 'results' ? params.get('crew') : view === 'guides' ? params.get('guide') : undefined;
    return `meta:${view}:${detail ?? ''}`;
  }
  if (tab === 'play' && playMode) return `play:${playMode}`;
  if (vaultBuild) return 'builder:vault';
  return tab;
}

function scrollKey(route: Route) {
  if (route.tab === 'shared') return `shared:${route.deck ?? ''}`;
  if (route.tab === 'meta') return `${screenKey(route)}:${new URLSearchParams(route.metaQuery).get('week') ?? ''}`;
  return screenKey(route);
}
const phone = () => window.matchMedia('(max-width: 760px)');
const subscribePhone = (update: () => void) => {
  const query = phone();
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
};

export function useVaultNavigation(scope: string, closeOverlays: () => void, main: RefObject<HTMLElement | null>) {
  const mobile = useSyncExternalStore(subscribePhone, () => phone().matches);
  const [navigation, setNavigation] = useState(() => {
    const route = readHash();
    return { route, visited: new Set([route.tab]), arrival: { top: 0, restoreScroll: false } };
  });
  const currentRoute = useRef(navigation.route);
  const screen = screenKey(navigation.route);
  const previousScreen = useRef(screen);
  const { tab, playMode, vaultBuild } = navigation.route;
  const screenLabel = vaultBuild ? 'Build from my cards' : tab === 'play' && playMode ? (playMode === 'campaign' ? 'Campaign' : 'Free Play')
    : tab === 'about' ? 'How it works' : tab === 'upgrade' ? 'Upgrade planner' : tab === 'shared' ? 'Shared deck'
      : TABS.find((item) => item.id === tab)!.label;
  useLayoutEffect(() => {
    document.title = `${screenLabel} · Cyberpunk TCG Vault`;
    // Focus the stable landmark before lazy content arrives; never steal focus when it resolves.
    // Match checkpoint/query updates and background collection sync are not new screens.
    if (previousScreen.current !== screen) main.current?.focus({ preventScroll: true });
    previousScreen.current = screen;
  }, [screen, screenLabel, main]);
  const currentScope = useRef(scope);
  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    const navigate = () => {
      const next = readHash();
      const current = currentRoute.current;
      if (next.tab === current.tab && next.deck === current.deck && next.match === current.match && next.playMode === current.playMode
        && next.metaQuery === current.metaQuery && next.vaultBuild === current.vaultBuild) return;
      const trackSectionScroll = current.tab === 'meta' || next.tab === 'meta' || current.vaultBuild || next.vaultBuild;
      const rememberScroll = mobile || trackSectionScroll;
      if (rememberScroll) positions.current.set(scrollKey(current), window.scrollY);
      closeOverlays();
      currentRoute.current = next;
      const fresh = next.tab === 'add' || next.tab === 'upgrade' || (next.tab === 'builder' && !!next.deck);
      const top = fresh ? 0 : positions.current.get(scrollKey(next)) ?? 0;
      const restoreScroll = !!trackSectionScroll && (fresh || scrollKey(current) !== scrollKey(next));
      setNavigation((prev) => ({ route: next, visited: new Set([...prev.visited, next.tab]), arrival: { top, restoreScroll } }));
    };
    const restoration = window.history.scrollRestoration;
    if (mobile) window.history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', navigate);
    return () => {
      window.removeEventListener('hashchange', navigate);
      if (mobile) window.history.scrollRestoration = restoration;
    };
  }, [mobile, closeOverlays]);

  useLayoutEffect(() => {
    const changedScope = currentScope.current !== scope;
    if (changedScope) {
      currentScope.current = scope;
      positions.current.clear();
    }
    if (mobile || navigation.route.tab === 'play' || navigation.arrival.restoreScroll) window.scrollTo(0, changedScope ? 0 : navigation.arrival.top);
  }, [mobile, navigation.arrival, navigation.route.tab, scope]);

  const consumeDeck = useCallback(() => {
    const current = currentRoute.current;
    if (current.tab !== 'builder' || !current.deck) return;
    const route: Route = { tab: 'builder', vaultBuild: false };
    window.history.replaceState(window.history.state, '', '#/builder');
    currentRoute.current = route;
    setNavigation((prev) => ({ ...prev, route }));
  }, []);

  return { route: navigation.route, visited: navigation.visited, mobile, consumeDeck, screenLabel };
}
