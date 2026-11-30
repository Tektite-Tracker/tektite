import { expect, refs, test } from './test';

test('Body and properties', async ({ page }) => {
  await page.goto(`/nodes/${refs().policy}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Retry policy' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Properties' }).or(page.getByLabel('Properties'))).toContainText(
    'ticket',
  );
  await expect(page.getByRole('button', { name: 'Copy path' })).toBeVisible();
  await expect(page.getByText('<script>alert(1)</script>')).toBeVisible();
});

test('Wikilinks and typed links', async ({ page }) => {
  await page.goto(`/nodes/${refs().policy}`);
  await expect(page.getByText('missing-000').first()).toBeVisible();
  await page.getByRole('link', { name: refs().retry }).first().click();
  await expect(page).toHaveURL(new RegExp(`/nodes/${refs().retry}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'Retry failed uploads' })).toBeVisible();
});

test('Evidence tab', async ({ page }) => {
  await page.goto(`/nodes/${refs().shipped}`);
  await page.getByRole('tab', { name: 'Evidence' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('chunking works');
  await expect(page.getByRole('tabpanel')).toContainText('Exit code');
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('set-status');
});

test('Setting a status', async ({ page }) => {
  await page.goto(`/nodes/${refs().policy}`);
  await page.getByText('blocked', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'blocked' })).toBeChecked();
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('set-status');
});

test('Adding a note', async ({ page }) => {
  await page.goto(`/nodes/${refs().policy}`);
  await page.getByRole('textbox', { name: 'Note' }).fill('Checked with the team');
  await page.getByRole('button', { name: 'Add note' }).click();
  await page.getByRole('tab', { name: 'History' }).click();
  await expect(page.getByRole('tabpanel').getByRole('listitem').first()).toContainText('note');
});
