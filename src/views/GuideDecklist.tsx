import { useState } from 'react';
import { BY_SLUG, TYPES, type RecommendedDeck } from '../lib/data';
import { formatMeleeDeck, totalCopies } from '../lib/deckDraft';
import { useStore } from '../lib/store';

export function GuideDecklist({ deck, onOpen }: { deck: RecommendedDeck; onOpen: (slug: string) => void }) {
  const { owned, collectionReady, toast } = useStore();
  const [missingOnly, setMissingOnly] = useState(false);
  const main = Object.entries(deck.cards).sort(([a], [b]) => {
    const first = BY_SLUG.get(a);
    const second = BY_SLUG.get(b);
    return (first?.cost ?? 0) - (second?.cost ?? 0) || (first?.display ?? a).localeCompare(second?.display ?? b);
  });
  const groups = [
    { name: 'Legends', cards: deck.legends.map((slug): [string, number] => [slug, 1]) },
    ...TYPES.filter((type) => type !== 'Legend').map((type) => ({
      name: type === 'Gear' ? 'Gear' : `${type}s`,
      cards: main.filter(([slug]) => BY_SLUG.get(slug)?.type === type),
    })),
    { name: 'Other cards', cards: main.filter(([slug]) => !BY_SLUG.has(slug)) },
  ];

  const countOwned = (slug: string, count: number) => Math.min(count, owned.get(slug) ?? 0);
  const filter = collectionReady && missingOnly;
  const rows = groups.map((group) => ({
    ...group,
    cards: filter ? group.cards.filter(([slug, count]) => countOwned(slug, count) < count) : group.cards,
  })).filter((group) => group.cards.length);

  async function copyList() {
    try {
      await navigator.clipboard.writeText(formatMeleeDeck({ ...deck, sideboard: {} }));
      toast('Melee list copied');
    } catch {
      toast('Clipboard blocked by browser', 'err');
    }
  }

  return (
    <section className="guide-decklist" aria-label={`${deck.name} decklist`}>
      <div className="guide-decklist-tools">
        <p className="meta-data-note">{deck.legends.length} Legends · {totalCopies(deck.cards)} main-deck cards</p>
        <div className="guide-decklist-actions">
          {collectionReady && <button type="button" className="chip" aria-pressed={missingOnly} onClick={() => setMissingOnly(!missingOnly)}>Missing only</button>}
          <button type="button" className="btn quiet sm" onClick={() => void copyList()}>Copy Melee list</button>
          {deck.sourceUrl && <a className="btn quiet sm" href={deck.sourceUrl}>Published list</a>}
        </div>
      </div>
      {rows.length ? <div className="guide-decklist-groups">
        {rows.map(({ name, cards }) => (
          <table key={name} className="guide-decklist-group">
            <caption>{name} <span>{cards.reduce((sum, [, count]) => sum + count, 0)}</span></caption>
            <thead>
              <tr><th scope="col">Card</th><th scope="col">List</th>{collectionReady && <th scope="col">Owned</th>}</tr>
            </thead>
            <tbody>
              {cards.map(([slug, count]) => {
                const card = BY_SLUG.get(slug);
                const have = countOwned(slug, count);
                return (
                  <tr key={slug}>
                    <th scope="row">{card ? <button type="button" className="linklike" onClick={() => onOpen(slug)}>{card.display}</button> : slug}</th>
                    <td>{count}</td>
                    {collectionReady && <td data-complete={have === count || undefined}>{have}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}
      </div> : <p role="status" className="guide-decklist-empty">You own every card in this list.</p>}
    </section>
  );
}
