import snapshots from './showdown-weeks.json';

export const showdownWeeks = snapshots;
export const latestShowdown = showdownWeeks[0];
export const showdownSource = 'https://nikiva-dev.github.io/night-city-meta/';

export type ShowdownWeek = (typeof showdownWeeks)[number];
export type ShowdownCrew = ShowdownWeek['crews'][number];

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

export function dateRange(start: string, end: string) {
  return dateFormat.formatRange(new Date(start), new Date(end));
}

export const crewKey = (legends: readonly string[]) => [...legends].sort().join('/');
export const fieldShare = (crew: ShowdownCrew, week: ShowdownWeek) => 100 * crew.entries / week.entries;
export const topEightRate = (crew: ShowdownCrew) => 100 * crew.topEight / crew.entries;

export const archivedShowdown = {
  window: 'Nov 14–20, 2026',
  entries: 681,
  topEight: 302,
  winners: 39,
  coverage: 23.2,
  families: [
    { name: 'RYY', colors: 'Red / Yellow / Yellow', entries: 206, topEight: 86, wins: 10 },
    { name: 'BBG', colors: 'Blue / Blue / Green', entries: 138, topEight: 65, wins: 5 },
    { name: 'RRG', colors: 'Red / Red / Green', entries: 110, topEight: 62, wins: 11 },
    { name: 'GGR', colors: 'Green / Green / Red', entries: 61, topEight: 25, wins: 5 },
    { name: 'RRY', colors: 'Red / Red / Yellow', entries: 34, topEight: 16, wins: 3 },
  ],
};
