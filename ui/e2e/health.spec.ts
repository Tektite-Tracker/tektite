import { expect, test } from './test';

test('A finding', async ({ page }) => {
  await page.goto('/health');
  const counts = page.getByRole('list', { name: 'Counts' });
  await expect(counts).toContainText('Warnings');
  const finding = page.getByRole('listitem').filter({ hasText: 'TKT-W101' }).first();
  await expect(finding).toContainText('.tektite/nodes/');
  await finding.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/nodes\//);
});

test('Including the stale check', async ({ page }) => {
  await page.goto('/health');
  await page.getByText('Include the stale evidence check').click();
  await expect(page).toHaveURL(/stale=true/);
  await expect(page.getByRole('main').getByRole('status')).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Counts' })).toBeVisible();
});
