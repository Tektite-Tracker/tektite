import { expect, test } from './test';

test('Humans and automated actors', async ({ page }) => {
  await page.goto('/agents');
  await expect(page.getByRole('listitem', { name: 'agent:e2e' })).toContainText('Automated');
  await expect(page.getByRole('listitem', { name: 'human:e2e' })).toContainText('Human');
  await expect(page.getByRole('listitem', { name: 'agent:e2e' })).toContainText('Retry failed uploads');
});

test('Force-releasing a live lease', async ({ page }) => {
  await page.goto('/agents');
  const agent = page.getByRole('listitem', { name: 'agent:e2e' });
  await agent.getByRole('button', { name: 'Force release Retry failed uploads' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('agent:e2e');
  await expect(dialog).toContainText('Retry failed uploads');
  await dialog.getByRole('textbox', { name: 'Reason' }).fill('stuck');
  await dialog.getByRole('button', { name: 'Force release' }).click();
  await expect(agent).toContainText('released by a human');
  await expect(agent.getByText('Retry failed uploads')).toHaveCount(1);
});
