import { latestShowdown } from '../data/showdown-meta';
import type { Deck } from '../lib/store';
import { Masthead } from '../components/ui';
import { metaHref, metaViews, readMetaView, vaultBuildHref } from '../lib/metaNavigation';
import { CuratedDecks } from './CuratedDecks';
import { MetaOverview } from './MetaOverview';
import { MetaResults } from './MetaResults';
import { MetaRules } from './MetaRules';
import './meta-intel.css';

export function MetaIntel({ query, onOpen, openInBuilder, onPlayAgainst }: {
  query?: string;
  onOpen: (slug: string) => void;
  openInBuilder: (id: string) => void;
  onPlayAgainst?: (deck: Deck, curatedId: string) => void;
}) {
  const params = new URLSearchParams(query);
  const view = readMetaView(params);

  return (
    <section className="meta-intel">
      <Masthead eyebrow="The Afterlife / Fixer's Notes" title="Meta" />
      <nav className="meta-nav" aria-label="Meta sections">
        <div className="meta-nav-main">
          {metaViews.map(({ id, label }) => <a key={id} href={id === 'results' ? metaHref(id, { week: latestShowdown.end }) : metaHref(id)} aria-current={id === view ? 'page' : undefined}>{label}</a>)}
        </div>
        <div className="meta-nav-actions">
          <a href={metaHref('rules')} aria-current={view === 'rules' ? 'page' : undefined}>Rules &amp; basics</a>
          <a href={vaultBuildHref}>Build from my cards</a>
        </div>
      </nav>
      {view === 'overview' && <MetaOverview />}
      {view === 'results' && <MetaResults params={params} />}
      {view === 'guides' && <CuratedDecks query={params.get('q') ?? ''} guide={params.get('guide') ?? undefined} decklist={params.get('section') === 'decklist'}
        onPlayAgainst={onPlayAgainst} onOpen={onOpen} openInBuilder={openInBuilder} />}
      {view === 'rules' && <MetaRules />}
    </section>
  );
}
