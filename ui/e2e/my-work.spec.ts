import { expect, test } from './test';

test('Work I hold', async ({ page }) => {
  await page.goto('/my-work');
  await expect(page.getByRole('listbox', { name: 'Mine' }).getByRole('option', { name: /Retry policy/ })).toBeVisible();
  await expect(
    page.getByRole('listbox', { name: 'Agents' }).getByRole('option', { name: /Retry failed uploads/ }),
  ).toContainText('agent:e2e');
});

test('Force-releasing a lease', async ({ page }) => {
  await page.goto('/my-work');
  const agents = page.getByRole('listbox', { name: 'Agents' });
  await agents.getByRole('option', { name: /Release me/ }).click();
  await page.getByRole('button', { name: 'Force release' }).click();
  const dialog = page.getByRole('dialog', { name: 'Force release' });
  await expect(dialog).toContainText('Release me');
  await expect(dialog).toContainText('agent:e2e');
  await dialog.getByRole('button', { name: 'Release the lease' }).click();
  await expect(dialog.getByText('This field is required')).toBeVisible();
  await dialog.getByLabel('Reason').fill('stuck agent');
  await dialog.getByRole('button', { name: 'Release the lease' }).click();
  await expect(agents.getByRole('option', { name: /Release me/ })).toHaveCount(0);
});
