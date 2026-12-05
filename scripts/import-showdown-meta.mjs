import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Pass a local checkout of nikiva-dev/night-city-meta and the weeks to import.
// Example: node scripts/import-showdown-meta.mjs /tmp/night-city-meta w3:2026-11-28:2026-12-04
const [, , source, ...weeks] = process.argv;
if (!source || !weeks.length) throw new Error('Expected a source checkout and week:start:end arguments');
if (execFileSync('git', ['-C', source, 'status', '--porcelain'], { encoding: 'utf8' }).trim()) {
  throw new Error('Use a clean source checkout so its revision identifies the imported data');
}
const revision = execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const cards = JSON.parse(readFileSync(new URL('../src/data/cards.json', import.meta.url)));
const output = new URL('../src/data/showdown-weeks.json', import.meta.url);
const snapshots = new Map();
try {
  for (const week of JSON.parse(readFileSync(output))) snapshots.set(week.end, week);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const normalize = (name) => name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
const legendByName = new Map(cards.filter((card) => card.type === 'Legend')
  .map((card) => [normalize(card.display), card.slug]));
legendByName.set(normalize("Jackie welles/Mama's favourite"), 'jackie-welles-mama-s-favorite');

for (const value of weeks) {
  const [id, start, end] = value.split(':');
  if (!/^w\d+$/.test(id) || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || start > end) {
    throw new Error(`Invalid week ${value}`);
  }
  const report = readFileSync(join(source, 'panels', `${id}.html`), 'utf8');
  const entries = JSON.parse(readFileSync(join(source, 'data', `decks_${id}.json`)));
  const summary = report.match(/>([\d,]+)<\/span><span class="hero__cap">([\d.]+)% of ranked players/);
  if (!summary) throw new Error(`Missing published list count and coverage in ${id}`);
  const reported = Number(summary[1].replaceAll(',', ''));
  if (entries.length > reported) throw new Error(`Detail export exceeds the reported list count in ${id}`);

  const crews = new Map();
  const seen = new Set();
  let excluded = 0;
  for (const entry of entries) {
    const legends = entry.legends.map((name) => legendByName.get(normalize(name))).sort();
    if (legends.length !== 3 || legends.includes(undefined) || new Set(legends).size !== 3) {
      excluded += 1;
      continue;
    }
    const key = legends.join('/');
    const path = entry.decklink.match(/^\/Decklist\/View\/([0-9a-f-]{36})$/i);
    const rank = entry.rank;
    const player = `${entry.melee_id}/${entry.username}`;
    if (!path || !Number.isInteger(rank) || rank < 1 || !/^\d+$/.test(entry.melee_id) || seen.has(player)) {
      throw new Error(`Invalid or duplicate placement in ${id}: ${player}`);
    }
    seen.add(player);
    const crew = crews.get(key) ?? { key, entries: 0, topEight: 0, wins: 0, finishes: [] };
    crew.entries += 1;
    if (rank <= 8) crew.topEight += 1;
    if (rank === 1) crew.wins += 1;
    const finish = { rank, event: entry.event.replace(/ \(\d+\)$/, ''), eventId: entry.melee_id, deckId: path[1] };
    if (rank <= 8) {
      if (crew.finishes[0]?.rank > 8) crew.finishes = [];
      crew.finishes.push(finish);
    } else if (!crew.finishes.length || rank < crew.finishes[0].rank) {
      crew.finishes = [finish];
    }
    crews.set(key, crew);
  }
  const rows = [...crews.values()].sort((a, b) => b.entries - a.entries || a.key.localeCompare(b.key));
  for (const row of rows) row.finishes.sort((a, b) => a.rank - b.rank || a.event.localeCompare(b.event));
  snapshots.set(end, { start, end, sourceWeek: id, revision, reported, coverage: Number(summary[2]), excluded, entries: entries.length - excluded, crews: rows });
  console.log(`${start} to ${end}: ${entries.length - excluded} verified lists from ${entries.length} exported lists (${reported} in the report)`);
}

const ordered = [...snapshots.values()].sort((a, b) => b.end.localeCompare(a.end));
const sections = ordered.map(({ crews, ...summary }) => {
  const metadata = JSON.stringify(summary, null, 4).slice(2, -2);
  const rows = crews.map((crew) => `      ${JSON.stringify(crew)}`).join(',\n');
  return `  {\n${metadata},\n    "crews": [\n${rows}\n    ]\n  }`;
});
writeFileSync(output, `[\n${sections.join(',\n')}\n]\n`);
