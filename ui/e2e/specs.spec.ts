import { expect, refs, test } from './test';

test('Listing specs', async ({ page }) => {
  await page.goto('/specs');
  const list = page.getByRole('list', { name: 'Specs' });
  await expect(list.getByRole('link', { name: 'Uploads' })).toBeVisible();
  await expect(list).toContainText('1 open gaps');
  await expect(list).toContainText('done');
  await expect(list).toContainText('awaiting approval');
});

test('Plans show their approval state', async ({ page }) => {
  await page.goto(`/specs/${refs().spec}`);
  await page.getByRole('tab', { name: 'Work' }).click();
  const tree = page.getByRole('list', { name: 'Plans and tickets' });
  await expect(tree).toContainText('Retry failed uploads');
  await expect(tree).toContainText('Awaiting approval');
  await expect(tree).toContainText('Approved at revision');
  await page.getByRole('tab', { name: 'Gaps' }).click();
  await expect(page.getByRole('region', { name: 'Open gaps' })).toContainText('No upload timeout');
});
