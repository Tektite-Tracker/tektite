import { expect, refs, test } from './test';

test('A gate', async ({ page }) => {
  await page.goto('/policy');
  const gates = page.getByRole('list', { name: 'Gates' });
  await expect(gates).toContainText('tickets require passing evidence before done');
  await expect(gates).toContainText('passing-evidence');
  await expect(gates).toContainText('Applies to ticket');
  await expect(gates).toContainText('Blocks');
  await expect(page.getByRole('button', { name: 'Copy path' })).toBeVisible();
});

test('Gates met or not for a node', async ({ page }) => {
  await page.goto(`/policy?node=${refs().retry}`);
  const gates = page.getByRole('list', { name: 'Gates' });
  await expect(gates).toContainText(/Passes|Fails/);
  await expect(page.getByRole('textbox', { name: 'Check a node (reference)' })).toHaveValue(refs().retry);
});
