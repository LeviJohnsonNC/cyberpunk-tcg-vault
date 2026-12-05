import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (route) => route.abort());
});

test('Meta leads with the briefing and restores weekly results after opening a crew', async ({ page }) => {
  await page.goto('/#/meta');
  await expect(page.getByRole('heading', { name: 'This week in Constructed' })).toBeVisible();
  await expect(page.getByText(/\d+ public Constructed deck builds/)).toBeVisible();
  await expect(page.getByText('Add your first cards')).toHaveCount(0);
  await page.getByRole('link', { name: 'View all results' }).click();
  const week = page.getByRole('combobox', { name: 'Reporting week' });
  await expect(week).toContainText('Dec 4, 2026');
  await week.click();
  await page.getByRole('option', { name: /Nov 21.*27, 2026/ }).click();
  const search = page.getByRole('searchbox', { name: 'Search Legends' });
  await search.fill('River Ward');
  const colours = page.getByRole('combobox', { name: 'Crew colours' });
  await colours.click();
  await page.getByRole('option', { name: /^RYY/ }).click();
  await page.getByRole('link', { name: /Ender of Legends.*Sit Down and Relax/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Published Top 8 finishes' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Nov 14.*20, 2026/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^View decklist for place 1/ }).first()).toHaveAttribute('href', /^https:\/\/melee.gg\/Decklist\/View\//);
  await expect(page.getByRole('link', { name: 'Open deck guide' })).toBeVisible();
  await page.goBack();
  await expect(week).toContainText('Nov');
  await expect(search).toHaveValue('River Ward');
  await expect(colours).toContainText('RYY');
  await expect(page.getByRole('link', { name: /Ender of Legends.*Sit Down and Relax/ }).first()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));

  await week.click();
  await page.getByRole('option', { name: /Nov 14.*20, 2026/ }).click();
  await page.getByText('Original November 21 report').click();
  await expect(page.getByRole('table', { name: 'Original results by Legend colours' })).toBeVisible();
});

test('guides deep link to their game plan and the collection builder preserves a draft', async ({ page }) => {
  await page.goto('/#/meta');
  await page.getByRole('link', { name: 'Deck Guides', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search decks and Legends' }).fill('Smasher Gear');
  await page.getByRole('link', { name: 'Smasher Gear (River / Viktor)' }).click();
  await expect(page.getByRole('heading', { name: 'Mulligan' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Playing against this deck' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Smasher Gear (River / Viktor)' })).toBeVisible();
  await page.getByRole('button', { name: /^Open draft/ }).click();
  const name = page.getByRole('textbox', { name: 'Deck name' });
  await expect(name).toHaveValue('Smasher Gear (River / Viktor)');
  await name.fill('Draft to keep');
  await page.getByRole('link', { name: 'Build from my cards', exact: true }).click();
  await expect(page.getByText('Add your first cards')).toBeVisible();
  await page.getByRole('link', { name: 'Back to workbench' }).click();
  await expect(name).toHaveValue('Draft to keep');
});

test('players can share a guide decklist, check ownership and copy the original list', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    localStorage.setItem('cptv.collection.v1', JSON.stringify([
      { slug: 'mantis-blades', printingId: 'unspecified:mantis-blades', qty: 4 },
      { slug: 'pepe-najarro-working-doubles', printingId: 'unspecified:pepe-najarro-working-doubles', qty: 1 },
    ]));
  });
  await page.goto('/#/meta');
  await page.getByRole('link', { name: 'Read the Jackie guide' }).click();
  await expect(page.getByRole('heading', { name: 'Playing against this deck' })).toBeVisible();
  const decklistTab = page.getByRole('tab', { name: 'Decklist' });
  await decklistTab.click();
  await expect(page).toHaveURL(/section=decklist$/);
  await page.reload();
  await expect(decklistTab).toHaveAttribute('aria-selected', 'true');
  const decklist = page.getByRole('tabpanel', { name: 'Decklist' });
  await expect(decklist.getByText('3 Legends · 40 main-deck cards')).toBeVisible();
  await expect(decklist.getByRole('columnheader', { name: 'Owned' }).first()).toBeVisible();
  await expect(decklist.getByRole('row', { name: /Mantis Blades/ }).getByRole('cell')).toHaveText(['3', '3']);
  await expect(decklist.getByRole('row', { name: /Pepe Najarro/ }).getByRole('cell')).toHaveText(['3', '1']);
  await decklist.getByRole('button', { name: 'Missing only' }).click();
  await expect(decklist.getByRole('row', { name: /Mantis Blades/ })).toHaveCount(0);
  await expect(decklist.getByRole('row', { name: /Pepe Najarro/ })).toBeVisible();

  await decklist.getByRole('button', { name: 'Copy Melee list' }).click();
  await expect(page.getByText('Melee list copied', { exact: true })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('MainDeck\n');
  expect(copied).toContain('3 Mantis Blades');
  expect(copied).toContain('1 Jackie Welles | Mama\'s Favorite');
  await expect(decklist.getByRole('link', { name: 'Published list' })).toHaveAttribute('href', /^https:\/\/nightcitytracker.com\/deck\//);

  await decklist.getByRole('button', { name: /Pepe Najarro/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
