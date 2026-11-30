import { expect, test } from './test';

test('Plans awaiting approval', async ({ page }) => {
  await page.goto('/inbox');
  await expect(page.getByRole('button', { name: /Approval/ })).toBeVisible();
  await expect(
    page.getByRole('listbox', { name: 'Approval' }).getByRole('option', { name: /Approve me/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('listbox', { name: 'Approval' }).getByRole('option', { name: /Retry uploads/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('listbox', { name: 'Review' }).getByRole('option', { name: /Chunk large uploads/ }),
  ).toBeVisible();
});

test('Approving a plan from the inbox', async ({ page }) => {
  await page.goto('/inbox');
  const approval = page.getByRole('listbox', { name: 'Approval' });
  await approval.getByRole('option', { name: /Approve me/ }).click();
  await page.getByRole('button', { name: /^Approve/ }).click();
  await expect(approval.getByRole('option', { name: /Approve me/ })).toHaveCount(0);
});
