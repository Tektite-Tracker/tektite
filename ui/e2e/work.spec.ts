import { expect, test } from './test';

test('Group order', async ({ page }) => {
  await page.goto('/work');
  const headings = page
    .getByRole('heading', { level: 2 })
    .filter({ hasText: /^(Active|Review|Blocked|Open|Done|Dropped|Other)/ });
  await expect(headings.first()).toBeVisible();
  const names = (await headings.allInnerTexts()).map((text) => text.split(/\s/)[0]);
  const order = ['Active', 'Review', 'Blocked', 'Open', 'Done', 'Dropped', 'Other'];
  expect(names).toEqual(order.filter((name) => names.includes(name)));
});

test('Filters survive a reload', async ({ page }) => {
  await page.goto('/work');
  await page
    .locator('label')
    .filter({ hasText: /^review$/ })
    .click();
  await expect(page).toHaveURL(/status=review/);
  await expect(page.getByRole('option', { name: /Chunk large uploads/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /Retry policy/ })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('option', { name: /Chunk large uploads/ })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'review' })).toBeChecked();
});

test('Creating from the list', async ({ page }) => {
  await page.goto('/work');
  await page.getByRole('option', { name: /Retry policy/ }).click();
  await page.keyboard.press('c');
  const dialog = page.getByRole('dialog', { name: 'New ticket' });
  await dialog.getByLabel('Title').fill('Created from the list');
  await page.keyboard.press('Enter');
  const created = page.getByRole('option', { name: /Created from the list/ });
  await expect(created).toBeVisible();
  await created.click();
  await page.keyboard.press('l');
  await expect(created).toContainText('human:e2e');
});
