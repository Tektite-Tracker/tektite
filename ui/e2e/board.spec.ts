import { expect, test } from './test';

test('Moving by keyboard', async ({ page }) => {
  await page.goto('/board');
  await page.getByRole('button', { name: 'Move Held by a gap' }).click();
  await page.getByRole('menuitem', { name: 'review' }).click();
  await expect(page.getByRole('region', { name: 'Review' }).getByText('Held by a gap')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Open' }).getByText('Held by a gap')).toHaveCount(0);
});

test('A move the server refuses', async ({ page }) => {
  await page.goto('/board');
  await page.getByRole('button', { name: 'Move Retry policy' }).click();
  await page.getByRole('menuitem', { name: 'done' }).click();
  await expect(page.getByRole('alert')).toContainText('passing evidence');
  await expect(page.getByRole('region', { name: 'Active' }).getByText('Retry policy')).toBeVisible();
});
