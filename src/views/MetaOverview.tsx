import { Pip } from '../components/bits';
import communityMeta from '../data/community-meta.json';
import { crewKey, dateRange, fieldShare, latestShowdown, showdownWeeks, showdownSource, topEightRate } from '../data/showdown-meta';
import { BY_SLUG, RECOMMENDED } from '../lib/data';
import { metaHref } from '../lib/metaNavigation';
import { CrewRows } from './MetaResults';

const number = new Intl.NumberFormat('en-CA');
const guideHref = (guide: string) => metaHref('guides', { guide });
const guideCrew = (guide: string) => crewKey(RECOMMENDED.find(({ id }) => id === guide)!.legends);
const briefWeek = showdownWeeks.find(({ end }) => end === '2026-12-04')!;
const precedingWeek = showdownWeeks.find(({ end }) => end === '2026-11-27')!;
const gear = briefWeek.crews.find(({ key }) => key === guideCrew('smasher-river-viktor'))!;
const priorGear = precedingWeek.crews.find(({ key }) => key === gear.key)!;
const bbg = briefWeek.crews.find(({ key }) => key === guideCrew('baby-girl-bbg'))!;
const jackie = briefWeek.crews.find(({ key }) => key === guideCrew('jackie-padre-streetkid'))!;
const crewHref = (crew: string) => metaHref('results', { week: briefWeek.end, crew });
const shareChange = (fieldShare(gear, briefWeek) - fieldShare(priorGear, precedingWeek)).toFixed(1);
const conversionDrop = (topEightRate(priorGear) - topEightRate(gear)).toFixed(1);
const communityShare = (count: number) => (100 * count / communityMeta.deckCount).toFixed(1);
const communityCrews = Object.entries(communityMeta.crews).sort(([, a], [, b]) => b - a).slice(0, 4);

export function MetaOverview() {
  return (
    <div className="meta-overview">
      <section className="panel hot meta-brief" aria-labelledby="meta-brief-title">
        <header>
          <p className="meta-kicker">Showdown briefing · {dateRange(briefWeek.start, briefWeek.end)}</p>
          <h2 id="meta-brief-title">This week in Constructed</h2>
        </header>
        <div className="meta-brief-grid">
          <article>
            <h3>Smasher Gear was the crew to expect</h3>
            <p>Smasher / River / Viktor rose {shareChange} percentage points in field share from the prior week. Its Top 8 conversion fell {conversionDrop} points, with {gear.topEight} of {gear.entries} entries making the cut. Prepare for River Ward to equip Gear before Smasher closes out the game.</p>
            <div className="meta-brief-links">
              <a href={crewHref(gear.key)}>See Smasher’s results</a>
              <a href={guideHref('smasher-river-viktor')}>Read the Smasher Gear guide</a>
            </div>
          </article>
          <article>
            <h3>BBG control led in wins</h3>
            <p>Alt / Hanako / Jackie recorded {bbg.wins} event wins and {bbg.topEight} Top 8 finishes. Hold a second threat in reserve when Towerfall can punish a wide board.</p>
            <div className="meta-brief-links">
              <a href={crewHref(bbg.key)}>See BBG’s results</a>
              <a href={guideHref('baby-girl-bbg')}>Read the BBG guide</a>
            </div>
          </article>
          <article>
            <h3>Jackie / Padre / Streetkid kept placing</h3>
            <p>{jackie.topEight} of its {jackie.entries} entries reached Top 8, with {jackie.wins} wins. Expect to defend against early pressure and keep a blocker ready.</p>
            <div className="meta-brief-links">
              <a href={crewHref(jackie.key)}>See Jackie’s results</a>
              <a href={guideHref('jackie-padre-streetkid')}>Read the Jackie guide</a>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="meta-field-title">
        <header className="meta-section-head">
          <h2 id="meta-field-title">Tournament field</h2>
          <a className="btn quiet sm" href={metaHref('results', { week: latestShowdown.end })}>View all results</a>
        </header>
        <p className="meta-data-note">
          {dateRange(latestShowdown.start, latestShowdown.end)} · {number.format(latestShowdown.reported)} published lists · {latestShowdown.coverage}% of ranked players.
          Field share uses {number.format(latestShowdown.entries)} verified lists. <a href={showdownSource}>Showdown report</a>
        </p>
        <CrewRows crews={latestShowdown.crews.slice(0, 4)} week={latestShowdown} />
      </section>

      <section aria-labelledby="meta-community-title">
        <header className="meta-section-head">
          <h2 id="meta-community-title">What players are building</h2>
        </header>
        <p className="meta-data-note">
          {number.format(communityMeta.deckCount)} public Constructed deck builds updated {dateRange(communityMeta.windowStart, communityMeta.asOf)}.
          Percentages show share of those builds. <a href="https://cyberpunktcg.com/decks?tab=community">Official Community Decks</a>
        </p>
        <div className="meta-community-grid">
          <section className="panel" aria-labelledby="community-legends">
            <h3 id="community-legends">Most-picked Legends</h3>
            <ul>
              {communityMeta.legends.slice(0, 4).map(({ slug, count }) => {
                const card = BY_SLUG.get(slug);
                return card && <li key={slug}><span><Pip color={card.color} bare /> {card.display}</span><b>{communityShare(count)}%</b></li>;
              })}
            </ul>
          </section>
          <section className="panel" aria-labelledby="community-crews">
            <h3 id="community-crews">Most-built crews</h3>
            <ul>
              {communityCrews.map(([key, count]) => <li key={key}>
                <span>{key.split('/').map((slug) => {
                  const card = BY_SLUG.get(slug);
                  return card?.name === 'V' ? card.display : card?.name ?? slug;
                }).join(' / ')}</span><b>{communityShare(count)}%</b>
              </li>)}
            </ul>
          </section>
        </div>
      </section>
    </div>
  );
}
