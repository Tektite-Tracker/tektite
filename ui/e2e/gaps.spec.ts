import { expect, test } from './test';

test('What a gap blocks', async ({ page }) => {
  await page.goto('/gaps');
  await expect(page.getByRole('option', { name: /No upload timeout/ })).toContainText('Blocks Held by a gap');
  await expect(page.getByRole('option', { name: /cover the timeout/ })).toContainText(
    'Blocks Has an open item from done',
  );
});

test('Closing an open item with evidence', async ({ page }) => {
  await page.goto('/gaps');
  await page.getByRole('option', { name: /cover the timeout/ }).click();
  await page.getByRole('button', { name: 'Close open item' }).click();
  await page.getByRole('button', { name: 'Close open item' }).last().click();
  await expect(page.getByText('Passing evidence for that node is required')).toBeVisible();
  await page.getByText('timeout covered', { exact: true }).click();
  await page.getByRole('button', { name: 'Close open item' }).last().click();
  await expect(page.getByRole('option', { name: /cover the timeout/ })).toHaveCount(0);
});
