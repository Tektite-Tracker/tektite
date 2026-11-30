import { expect, refs, test } from './test';

test('Comparing with the approved revision', async ({ page }) => {
  await page.goto(`/nodes/${refs().revised}`);
  const approval = page.getByRole('region', { name: 'Plan approval' });
  await expect(approval).toContainText('no longer applies');
  await expect(approval).toContainText('Awaiting approval');
  await expect(approval).toContainText('Held ticket');
  await expect(approval.getByRole('radio', { name: '1', exact: true }).first()).toBeChecked();
  await expect(approval.getByLabel('Differences')).toContainText('Second draft');
});

test('Approving', async ({ page }) => {
  await page.goto(`/nodes/${refs().approvable}`);
  const approval = page.getByRole('region', { name: 'Plan approval' });
  await approval.getByRole('button', { name: /^Approve/ }).click();
  await expect(approval).toContainText('Approved by human:e2e');
});
