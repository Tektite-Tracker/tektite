import { expect, test } from './test';

test('Group order', async ({ page }) => {
  await page.goto('/work');
  const headings = page.getByRole('heading', { level: 2 }).filter({ hasText: /^(Active|Review|Blocked|Open|Done|Dropped|Other)/ });
  await expect(headings.first()).toBeVisible();
  const names = (await headings.allInnerTexts()).map((text) => text.split(/\s/)[0]);
  const order = ['Active', 'Review', 'Blocked', 'Open', 'Done', 'Dropped', 'Other'];
  expect(names).toEqual(order.filter((name) => names.includes(name)));
});

test('Filters survive a reload', async ({ page }) => {
  await page.goto('/work');
  await page.locator('label').filter({ hasText: /^review$/ }).click();
  await expect(page).toHaveURL(/status=review/);
  await expect(page.getByRole('option', { name: /Chunk large uploads/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /Retry policy/ })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('option', { name: /Chunk large uploads/ })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'review' })).toBeChecked();
});
