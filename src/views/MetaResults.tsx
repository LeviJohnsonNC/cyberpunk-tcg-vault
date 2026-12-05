import { useState } from 'react';
import { CardImg, Pip } from '../components/bits';
import { VaultSelect } from '../components/VaultSelect';
import { BY_SLUG, RECOMMENDED } from '../lib/data';
import { metaHref, openMetaHref, replaceMetaFilters } from '../lib/metaNavigation';
import {
  archivedShowdown, crewKey, dateRange, fieldShare, latestShowdown, showdownSource, showdownWeeks, topEightRate,
  type ShowdownCrew, type ShowdownWeek,
} from '../data/showdown-meta';

const crewCards = (key: string) => key.split('/').map((slug) => ({
  slug, card: BY_SLUG.get(slug),
}));
const colourCode = (crew: ShowdownCrew) => crewCards(crew.key).map(({ card }) => card?.color[0] ?? '?').sort().join('');
const colourNames: Record<string, string> = { B: 'Blue', G: 'Green', R: 'Red', Y: 'Yellow', '?': 'Unknown' };
const number = new Intl.NumberFormat('en-CA');
const weekOptions = showdownWeeks.map(({ start, end }) => ({ value: end, label: dateRange(start, end) }));
const pageSize = 20;

function CrewName({ crew }: { crew: ShowdownCrew }) {
  return <span className="meta-crew-name">{crewCards(crew.key).map(({ slug, card }) => (
    <span key={slug}>{card && <Pip color={card.color} bare />} <span>{card?.name ?? slug.replaceAll('-', ' ')}{card?.sub && <small>{card.sub}</small>}</span></span>
  ))}</span>;
}

export function CrewRows({ crews, week, q, colours }: { crews: ShowdownCrew[]; week: ShowdownWeek; q?: string; colours?: string }) {
  return (
    <ul className="meta-crew-rows">
      {crews.map((crew) => (
        <li key={crew.key}>
          <a className="meta-crew-link" href={metaHref('results', { week: week.end, crew: crew.key, q, colours })}>
            <CrewName crew={crew} />
            <dl className="meta-crew-stats">
              <div><dt>Entries</dt><dd>{crew.entries}</dd></div>
              <div><dt>Field share</dt><dd>{fieldShare(crew, week).toFixed(1)}%</dd></div>
              <div><dt>Top 8</dt><dd>{crew.topEight}</dd></div>
              <div><dt>Wins</dt><dd>{crew.wins}</dd></div>
            </dl>
          </a>
        </li>
      ))}
    </ul>
  );
}

function CrewDetail({ crew, week, back }: { crew: ShowdownCrew; week: ShowdownWeek; back: string }) {
  const guides = RECOMMENDED.filter((item) => crewKey(item.legends) === crew.key);
  const guide = guides.find(({ sourceUrl }) => sourceUrl) ?? guides[0];
  const priorWeek = showdownWeeks[showdownWeeks.indexOf(week) + 1];
  const priorCrew = priorWeek?.crews.find(({ key }) => key === crew.key);
  return (
    <section className="meta-crew-detail" aria-labelledby="meta-crew-title">
      <a className="meta-back" href={back}>‹ All crews for this week</a>
      <div className="panel hot meta-crew-header">
        <div>
          <p className="meta-kicker">{dateRange(week.start, week.end)} · Night City Showdowns</p>
          <h2 id="meta-crew-title"><CrewName crew={crew} /></h2>
          <dl className="meta-crew-stats">
            <div><dt>Entries</dt><dd>{crew.entries}</dd></div>
            <div><dt>Field share</dt><dd>{fieldShare(crew, week).toFixed(1)}%</dd></div>
            <div><dt>Top 8</dt><dd>{crew.topEight}</dd></div>
            <div><dt>Top 8 conversion</dt><dd>{topEightRate(crew).toFixed(1)}%</dd></div>
            <div><dt>Wins</dt><dd>{crew.wins}</dd></div>
          </dl>
          {guide && <a className="btn quiet" href={metaHref('guides', { guide: guide.id })}>Open deck guide</a>}
        </div>
        <div className="meta-crew-art" aria-hidden="true">
          {crewCards(crew.key).map(({ slug }) => <CardImg key={slug} slug={slug} alt="" />)}
        </div>
      </div>
      {priorCrew && <p className="meta-data-note">
        <a href={metaHref('results', { week: priorWeek.end, crew: crew.key })}>{dateRange(priorWeek.start, priorWeek.end)}</a>
        {' · '}{priorCrew.entries} entries ({fieldShare(priorCrew, priorWeek).toFixed(1)}% of the verified field), {priorCrew.topEight} Top 8 ({topEightRate(priorCrew).toFixed(1)}% conversion), {priorCrew.wins} wins.
      </p>}
      <h3 className="meta-subhead">{crew.topEight ? 'Published Top 8 finishes' : 'Best published finish'}</h3>
      <ul className="meta-finishes">
        {crew.finishes.map(({ rank, event, eventId, deckId }) => <li key={deckId} className="panel">
          <span className="meta-finish-rank" aria-label={`Place ${rank}`}>#{rank}</span>
          <a href={`https://melee.gg/Tournament/View/${eventId}`}>{event}</a>
          <a className="btn quiet sm" href={`https://melee.gg/Decklist/View/${deckId}`} aria-label={`View decklist for place ${rank} at ${event}`}>View decklist</a>
        </li>)}
      </ul>
    </section>
  );
}

function PreviousReport() {
  return <details className="panel meta-disclosure meta-learn-topic">
    <summary>Original November 21 report</summary>
    <p className="meta-data-note">{archivedShowdown.window} · {archivedShowdown.entries} published entries, {archivedShowdown.topEight} Top 8 lists and {archivedShowdown.winners} winning lists. The original report covered {archivedShowdown.coverage}% of ranked players.</p>
    <table className="meta-showdown-table" aria-label="Original results by Legend colours">
      <thead><tr><th scope="col">Legend colours</th><th scope="col">Field share</th><th scope="col">Top 8</th><th scope="col">Wins</th></tr></thead>
      <tbody>{archivedShowdown.families.map((family) => <tr key={family.name}>
        <th scope="row"><abbr title={family.colors}>{family.name}</abbr></th>
        <td>{(100 * family.entries / archivedShowdown.entries).toFixed(1)}%</td><td>{family.topEight}</td><td>{family.wins}</td>
      </tr>)}</tbody>
    </table>
    <p className="meta-data-note">Alt / Hanako / Jackie appeared in 113 entries. Smasher / Padre / Streetkid had eight published wins and reached Top 8 in 32 of its 48 entries.</p>
  </details>;
}

function ResultsList({ week, q, colours }: { week: ShowdownWeek; q: string; colours: string }) {
  const [limit, setLimit] = useState(pageSize);
  const words = q.toLowerCase().trim().split(/\s+/);
  const filtered = week.crews.filter((crew) => {
    if (colours && colourCode(crew) !== colours) return false;
    const names = crewCards(crew.key).map(({ card, slug }) => card?.display ?? slug.replaceAll('-', ' ')).join(' ').toLowerCase();
    return words.every((word) => names.includes(word));
  });
  return <>
    <p className="meta-list-count" role="status">Showing {Math.min(limit, filtered.length)} of {filtered.length} crews</p>
    <CrewRows crews={filtered.slice(0, limit)} week={week} q={q} colours={colours} />
    {!filtered.length && <p className="panel meta-state">No crews match these filters.</p>}
    {filtered.length > limit && <button type="button" className="btn quiet meta-more" onClick={() => setLimit(limit + pageSize)}>Show more crews</button>}
  </>;
}

export function MetaResults({ params }: { params: URLSearchParams }) {
  const week = showdownWeeks.find(({ end }) => end === params.get('week')) ?? latestShowdown;
  const q = params.get('q') ?? '';
  const options = [...new Set(week.crews.map(colourCode))].sort();
  const selected = params.get('colours') ?? '';
  const colours = options.includes(selected) ? selected : '';
  const crewId = params.get('crew');
  const crew = week.crews.find(({ key }) => key === crewId);
  const back = metaHref('results', { week: week.end, q, colours });

  return (
    <>
      {crew && <CrewDetail crew={crew} week={week} back={back} />}
      <section aria-labelledby="meta-results-title" hidden={!!crew}>
        <header className="meta-section-head">
          <h2 id="meta-results-title">Tournament Results</h2>
          <p>Worldwide Constructed · Night City Showdowns</p>
        </header>
        {crewId && !crew && <p role="status" className="callout">This crew is unavailable for the selected week.</p>}
        <div className="meta-result-controls">
          <div className="meta-option">
            <label className="meta-control-label" htmlFor="meta-week">Reporting week</label>
            <VaultSelect id="meta-week" value={week.end} options={weekOptions}
              onValueChange={(end) => openMetaHref(metaHref('results', { week: end, q, colours }))} />
          </div>
          <div className="meta-option">
            <label className="meta-control-label" htmlFor="meta-legend-search">Search Legends</label>
            <input className="input" id="meta-legend-search" type="search" value={q} placeholder="e.g. River Ward"
              onChange={(event) => replaceMetaFilters(metaHref('results', { week: week.end, q: event.target.value, colours }))} />
          </div>
          <div className="meta-option">
            <label className="meta-control-label" htmlFor="meta-result-colours">Crew colours</label>
            <VaultSelect id="meta-result-colours" value={colours} options={[
              { value: '', label: 'All crews' }, ...options.map((value) => ({ value, label: `${value} · ${[...value].map((code) => colourNames[code]).join(' / ')}` })),
            ]} onValueChange={(value) => replaceMetaFilters(metaHref('results', { week: week.end, q, colours: value }))} />
          </div>
        </div>
        <p className="meta-data-note">
          The report covers {number.format(week.reported)} published lists ({week.coverage}% of ranked players). Field share below uses {number.format(week.entries)} lists with verified Legend crews.
          {week.reported !== week.entries + week.excluded && ` The decklist export contains ${number.format(week.entries + week.excluded)} of the report's lists.`}
          {week.excluded > 0 && ` ${week.excluded} exported ${week.excluded === 1 ? 'list had an invalid crew' : 'lists had invalid crews'}.`}
          {' '}<a href={showdownSource}>Showdown report</a>
          {' · '}<a href={`https://github.com/nikiva-dev/night-city-meta/blob/${week.revision}/data/decks_${week.sourceWeek}.json`}>Snapshot source</a>
        </p>
        <ResultsList key={JSON.stringify([week.end, q, colours])} week={week} q={q} colours={colours} />
        {week.end === '2026-11-20' && <PreviousReport />}
      </section>
    </>
  );
}
