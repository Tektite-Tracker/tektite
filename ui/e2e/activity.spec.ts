import { expect, test } from './test';

test('Order', async ({ page }) => {
  await page.goto('/activity');
  const feed = page.getByRole('list', { name: 'Events, newest first' });
  await expect(feed.getByRole('listitem').first()).toBeVisible();
  const times = await feed
    .locator('time')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime') ?? ''));
  expect(times).toEqual([...times].sort().reverse());
  await expect(
    feed
      .getByRole('listitem')
      .filter({ has: page.getByRole('img', { name: 'Human', exact: true }) })
      .first(),
  ).toBeVisible();
  await expect(
    feed
      .getByRole('listitem')
      .filter({ has: page.getByRole('img', { name: 'Automated', exact: true }) })
      .first(),
  ).toBeVisible();
});

test('By actor, node kind and event type', async ({ page }) => {
  await page.goto('/activity');
  await page.getByRole('button', { name: 'Filters' }).click();
  await page.getByRole('textbox', { name: 'Actor' }).fill('agent:e2e');
  await expect(page).toHaveURL(/actor=agent%3Ae2e/);
  const feed = page.getByRole('list', { name: 'Events, newest first' });
  await expect(feed.getByRole('listitem').first()).toContainText('agent:e2e');
  await expect(feed.getByRole('listitem').filter({ hasText: 'human:e2e' })).toHaveCount(0);
});
