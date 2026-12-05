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
