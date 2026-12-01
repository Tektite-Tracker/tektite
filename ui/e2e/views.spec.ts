import { expect, test } from './test';

test('Saving a view', async ({ page }) => {
  await page.goto('/work?status=review');
  await page.getByRole('button', { name: 'Save view' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'Name' }).fill('Needs review');
  await page.getByRole('dialog').getByRole('button', { name: 'Save view' }).click();
  const link = page.getByRole('navigation', { name: 'Screens' }).getByRole('link', { name: 'Needs review' });
  await expect(link).toBeVisible();
  await page.goto('/inbox');
  await link.click();
  await expect(page).toHaveURL(/\/work\?status=review/);
  await page.getByRole('navigation', { name: 'Screens' }).getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('link', { name: 'Views', exact: true }).click();
  await page.getByRole('button', { name: 'Rename Needs review' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'Name' }).fill('Review queue');
  await page.getByRole('dialog').getByRole('button', { name: 'Rename' }).click();
  await expect(
    page.getByRole('navigation', { name: 'Screens' }).getByRole('link', { name: 'Review queue' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Delete Review queue' }).click();
  await expect(page.getByRole('link', { name: 'Review queue' })).toHaveCount(0);
});

test('Storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await page.goto('/work?status=review');
  await expect(page.getByText('Views cannot be saved')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save view' })).toBeDisabled();
});
