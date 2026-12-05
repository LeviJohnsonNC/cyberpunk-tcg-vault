import { useMemo, useState, type ReactNode } from 'react';
import { CardImg, Pip } from '../components/bits';
import { ViewTabs } from '../components/ui';
import { VaultSelect } from '../components/VaultSelect';
import { BY_SLUG, COLORS, RECOMMENDED, type Color, type RecommendedDeck } from '../lib/data';
import { estimateText } from '../lib/currency';
import { CLOSE_THRESHOLD, completion, deckFromRecommended, costRank, matchesFilter, validate, type BuildFilter } from '../lib/decks';
import { useStore, type Deck } from '../lib/store';
import { communityCrewMatches, communityPopularityLabel } from '../lib/communityPopularity';
import { competitiveGuides } from '../data/competitive-guides';
import { crewKey, dateRange, latestShowdown } from '../data/showdown-meta';
import { metaHref, openMetaHref, replaceMetaFilters } from '../lib/metaNavigation';
import { GuideDecklist } from './GuideDecklist';

const KIND_LABEL = { budget: 'Budget', meta: 'Community meta', brew: 'Brew' } as const;
const LS_KEY = 'cptv.meta.filters.v1';
const BUILD_LABEL: Record<BuildFilter, string> = { all: 'All decks', close: `${CLOSE_THRESHOLD}%+ owned`, owned: 'Fully owned' };
const SORTS = [
  { value: 'fit', label: 'Best fit for my vault' },
  { value: 'cost', label: 'Cheapest to finish' },
  { value: 'popularity', label: 'Community popularity' },
  { value: 'showdown', label: 'Showdown entries' },
  { value: 'name', label: 'Name' },
] as const;

type SortKey = (typeof SORTS)[number]['value'];
interface Filters {
  build: BuildFilter;
  colors: Color[];
  sort: SortKey;
}

const DEFAULTS: Filters = { build: 'all', colors: [], sort: 'fit' };
const showdownEntriesByCrew = new Map(latestShowdown.crews.map(({ key, entries }) => [key, entries]));
const LISTS = RECOMMENDED.map((deck) => ({
  deck,
  legal: validate({ ...deck, sideboard: {} }).legal,
  crewMatches: communityCrewMatches(deck.legends),
  showdownEntries: showdownEntriesByCrew.get(crewKey(deck.legends)),
  search: [deck.name, deck.archetype, ...deck.legends.map((slug) => BY_SLUG.get(slug)?.display)].join(' ').toLowerCase(),
}));
const needsVault = (sort: SortKey) => sort === 'fit' || sort === 'cost';

function loadFilters(): Filters {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    return {
      build: saved?.build === 'close' || saved?.build === 'owned' ? saved.build : DEFAULTS.build,
      colors: Array.isArray(saved?.colors) ? COLORS.filter((color) => saved.colors.includes(color)) : [],
      sort: SORTS.find(({ value }) => value === saved?.sort)?.value ?? DEFAULTS.sort,
    };
  } catch {
    return DEFAULTS;
  }
}

const guideTabs = [{ id: 'plan', label: 'Game plan' }, { id: 'decklist', label: 'Decklist' }] as const;

function GuideContent({ deck, showDecklist, query, onOpen, plan, legality }: {
  deck: RecommendedDeck;
  showDecklist: boolean;
  query: string;
  onOpen: (slug: string) => void;
  plan: ReactNode;
  legality: ReactNode;
}) {
  const tab = showDecklist ? 'decklist' : 'plan';
  return (
    <>
      <div className="guide-content-nav">
        <ViewTabs id="guide-content" label="Guide sections" tabs={guideTabs} value={tab}
          onChange={(next) => openMetaHref(metaHref('guides', { guide: deck.id, q: query, section: next === 'decklist' ? next : undefined }))} />
        {legality}
      </div>
      <div id="guide-content-panel-plan" role="tabpanel" aria-labelledby="guide-content-tab-plan" tabIndex={0} hidden={tab !== 'plan'}>{plan}</div>
      <div id="guide-content-panel-decklist" role="tabpanel" aria-labelledby="guide-content-tab-decklist" tabIndex={0} hidden={!showDecklist}>
        <GuideDecklist deck={deck} onOpen={onOpen} />
      </div>
    </>
  );
}

export function CuratedDecks({ query, guide, decklist, onOpen, openInBuilder, onPlayAgainst }: { query: string; guide?: string; decklist: boolean; onOpen: (slug: string) => void; openInBuilder: (id: string) => void; onPlayAgainst?: (deck: Deck, curatedId: string) => void }) {
  const { owned, collectionReady, collectionError, retryCollection } = useStore();
  const [f, setF] = useState<Filters>(loadFilters);
  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setF(next);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* Filters still apply for this visit. */
    }
  };

  const scored = useMemo(() => LISTS.map((item) => ({ ...item, fit: collectionReady ? completion(item.deck, owned) : null })), [collectionReady, owned]);
  const sort = !collectionReady && needsVault(f.sort) ? 'name' : f.sort;
  const active = scored.find(({ deck }) => deck.id === guide);
  const words = query.trim().toLowerCase().split(/\s+/);
  const shown = active ? [active] : scored
    .filter(({ search }) => words.every((word) => search.includes(word)))
    .filter(({ deck, fit }) => (!fit || matchesFilter(fit, f.build)) && (!f.colors.length || deck.colors.some((color) => f.colors.includes(color))))
    .sort((a, b) => {
      const byName = a.deck.name.localeCompare(b.deck.name);
      if (sort === 'popularity') return b.crewMatches - a.crewMatches || byName;
      if (sort === 'showdown') return (b.showdownEntries ?? -1) - (a.showdownEntries ?? -1) || byName;
      if (sort === 'name' || !a.fit || !b.fit) return byName;
      const fit = b.fit.pct - a.fit.pct;
      const cost = costRank(a.fit.estimate) - costRank(b.fit.estimate);
      return sort === 'cost' ? cost || fit : fit || cost;
    });
  const closest = scored.reduce<(typeof scored)[number] | undefined>((best, item) =>
    item.fit && (!best?.fit || item.fit.pct > best.fit.pct) ? item : best, undefined);

  return (
    <section aria-labelledby="meta-curated-title">
      <header className="meta-section-head">
        <h2 id="meta-curated-title">Deck Guides</h2>
      </header>
      {active && <a className="meta-back" href={metaHref('guides', { q: query })}>‹ All deck guides</a>}
      {guide && !active && <p role="status" className="callout">This deck guide is unavailable.</p>}
      {!collectionReady && (
        <div className="callout meta-curated-status" role={collectionError ? 'alert' : 'status'}>
          {collectionError ? <>Couldn’t load your vault. Deck guides are still available. <button className="linklike" onClick={retryCollection}>Try again</button></>
            : 'Loading your vault for ownership and cost estimates. You can browse the lists now.'}
        </div>
      )}
      {!active && <>
        <div className="meta-option meta-guide-search">
          <label className="meta-control-label" htmlFor="meta-guide-search">Search decks and Legends</label>
          <input className="input" id="meta-guide-search" type="search" value={query} placeholder="e.g. Smasher Gear"
            onChange={(event) => replaceMetaFilters(metaHref('guides', { q: event.target.value }))} />
        </div>
        <div className="meta-curated-filters">
          <div className="meta-option">
            <span className="meta-control-label" id="meta-status-label">Copies owned</span>
            <div className="chips" role="group" aria-labelledby="meta-status-label">
              {(['all', 'close', 'owned'] as const).map((status) => (
                <button key={status} type="button" className="chip" aria-pressed={(collectionReady ? f.build : 'all') === status}
                  disabled={!collectionReady} onClick={() => set({ build: status })}>{BUILD_LABEL[status]}</button>
              ))}
            </div>
          </div>
          <div className="meta-option">
            <span className="meta-control-label" id="meta-colors-label">Includes any selected colour</span>
            <div className="chips" role="group" aria-labelledby="meta-colors-label">
              {COLORS.map((color) => (
                <button key={color} type="button" className={`chip c-${color}${f.colors.includes(color) ? ' on' : ''}`} aria-pressed={f.colors.includes(color)}
                  onClick={() => set({ colors: f.colors.includes(color) ? f.colors.filter((c) => c !== color) : [...f.colors, color] })}>{color}</button>
              ))}
            </div>
          </div>
          <div className="meta-option meta-curated-sort">
            <label className="meta-control-label" htmlFor="meta-sort">Sort by</label>
            <VaultSelect id="meta-sort" value={sort} onValueChange={(value) => set({ sort: value as SortKey })}
              options={SORTS.map((option) => ({ ...option, disabled: !collectionReady && needsVault(option.value) }))} />
          </div>
        </div>
        <p className="meta-list-count" role="status">{shown.length} of {LISTS.length} decks</p>
        {sort === 'popularity' && <p className="meta-popularity-source">
          {communityPopularityLabel}
        </p>}
        {sort === 'showdown' && <p className="meta-popularity-source">
          Entries with the same three Legends among {latestShowdown.entries} verified Showdown lists.
          {' '}<a href={metaHref('results', { week: latestShowdown.end })}>{dateRange(latestShowdown.start, latestShowdown.end)} results</a>.
        </p>}
      </>}
      {shown.length === 0 ? (
        <div className="panel meta-state">
          <h3>No deck matches these filters</h3>
          <p>{collectionReady && !owned.size ? 'Your vault is empty. Show all decks to explore the lists.' : closest?.fit
            ? `Closest overall is ${closest.deck.name} at ${closest.fit.pct}% owned. Cost to finish: ${estimateText(closest.fit.estimate)}.`
            : 'Try another colour or show all decks.'}</p>
          <button className="btn quiet" onClick={() => { set({ build: 'all', colors: [] }); replaceMetaFilters(metaHref('guides')); }}>Show all decks</button>
        </div>
      ) : (
        <div className="meta-curated-list">
          {shown.map(({ deck: d, legal, fit, crewMatches, showdownEntries }) => {
            const tactics = competitiveGuides[d.id];
            const base = d.base ? RECOMMENDED.find((item) => item.id === d.base)?.name : null;
            const plan = (
              <div className="meta-game-plan">
                <div>
                  {tactics && <><h4>Recognise it</h4><p>{tactics.recognise}</p></>}
                  <h4>Game plan</h4>
                  <ol>{d.plan.map((line, index) => <li key={index}>{line}</li>)}</ol>
                  <h4>Key cards</h4>
                  <ul>{d.keyCards.map((card) => (
                    <li key={card.slug}><button className="linklike" type="button" onClick={() => onOpen(card.slug)}>{BY_SLUG.get(card.slug)?.display}</button> · {card.why}</li>
                  ))}</ul>
                </div>
                <div>
                  <h4>Mulligan</h4><p>{d.mulligan}</p>
                  {tactics && <p>{tactics.keep}</p>}
                  {tactics && <><h4>Playing against this deck</h4><p>{tactics.response}</p></>}
                  <h4>Weak spots</h4><p>{d.weaknesses}</p>
                  {active && showdownEntries !== undefined && <p><a href={metaHref('results', { week: latestShowdown.end, crew: crewKey(d.legends) })}>See this crew’s Showdown results</a></p>}
                  <h4>Source</h4><p>{d.sourceUrl ? <a href={d.sourceUrl} target="_blank" rel="noreferrer">{d.source}</a> : d.source}</p>
                  <p><b>Editorial confidence</b> · {d.confidence}</p>
                  {base && <p><b>Upgrade of</b> · {base}</p>}
                </div>
              </div>
            );
            const legality = <span className={`badge meta-legal ${legal ? 'ok' : 'low'}`}>{legal ? 'Legal deck' : 'Check legality'}</span>;
            return (
              <article key={d.id} className="meta-curated-card panel" data-guide-detail={!!active || undefined} aria-labelledby={`deck-${d.id}`}>
                <div className="meta-curated-main">
                  <div className="meta-curated-art" aria-label="Legend cards">
                    {d.legends.map((slug) => <button key={slug} type="button" title={BY_SLUG.get(slug)?.display}
                      aria-label={`Open ${BY_SLUG.get(slug)?.display}`} onClick={() => onOpen(slug)}><CardImg slug={slug} alt="" /></button>)}
                  </div>
                  <div className="meta-curated-identity">
                    <div className="meta-category">{d.sourceUrl ? 'Tournament finish' : KIND_LABEL[d.kind]} <span>·</span> {d.archetype}</div>
                    <h3 id={`deck-${d.id}`}>{active ? d.name : <a href={metaHref('guides', { guide: d.id, q: query })}>{d.name}</a>}</h3>
                    <div className="meta-deck-colours"><span aria-hidden="true">{d.colors.map((color) => <Pip key={color} color={color} bare />)}</span> {d.colors.join(' / ')}</div>
                    {sort === 'popularity' && <p className="meta-popularity-count">{crewMatches} public {crewMatches === 1 ? 'deck' : 'decks'} with this crew</p>}
                    {sort === 'showdown' && showdownEntries !== undefined && <p className="meta-popularity-count">{showdownEntries} Showdown entries with this crew</p>}
                    <p className="meta-curated-hook">{d.summary}</p>
                  </div>
                  <dl className="meta-curated-fit">
                    <div>
                      <dt>Copies owned</dt>
                      <dd>{fit ? <><b>{fit.have}/{fit.total}</b> <span>({fit.pct}%)</span></> : 'Unavailable'}</dd>
                      {fit && <div className="track" aria-hidden="true"><div className={fit.have === fit.total ? 'done' : ''} style={{ width: `${fit.pct}%` }} /></div>}
                    </div>
                    <div><dt>Cost to finish</dt><dd className={fit?.estimate.copies === 0 ? 'good' : undefined}>{fit ? estimateText(fit.estimate) : 'Unavailable'}</dd></div>
                  </dl>
                  <div className="meta-curated-action">
                    <button className="btn meta-open-draft" onClick={() => openInBuilder(d.id)}>Open draft<span> in Deck Builder</span></button>
                    <p>Edit and save in Deck Builder.</p>
                    {onPlayAgainst && <button className="btn quiet" onClick={() => { const deck = deckFromRecommended(d.id); if (deck) onPlayAgainst(deck, d.id); }}>Play against this deck</button>}
                  </div>
                </div>
                <div className="meta-curated-detail-row">
                  {active ? <GuideContent key={d.id} deck={d} showDecklist={decklist} query={query} onOpen={onOpen} plan={plan} legality={legality} /> : <>
                    <details className="meta-disclosure meta-curated-details">
                      <summary>Game plan</summary>
                      {plan}
                    </details>
                    {legality}
                  </>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
