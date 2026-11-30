import { expect, test } from './test';

test('Passing and failing', async ({ page }) => {
  await page.goto('/evidence');
  await expect(page.getByRole('button', { name: /^Failing/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /full suite fails/ })).toContainText('Exit code 1');
  await page.getByRole('radiogroup', { name: 'Result' }).getByText('Passing').click();
  await expect(page.getByRole('option', { name: /full suite fails/ })).toHaveCount(0);
});

test('Output', async ({ page }) => {
  await page.goto('/evidence');
  await page.getByRole('option', { name: /full suite fails/ }).click();
  const output = page.getByLabel('Command output');
  await expect(output).toContainText('line 1');
  await expect(output).not.toContainText('line 20');
  await page.getByRole('button', { name: 'Show all output' }).click();
  await expect(output).toContainText('line 20');
  await expect(page.getByRole('button', { name: 'Rerun' })).toBeDisabled();
});
