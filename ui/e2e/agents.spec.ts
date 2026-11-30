import { expect, test } from './test';

test('Humans and automated actors', async ({ page }) => {
  await page.goto('/agents');
  await expect(page.getByRole('listitem', { name: 'agent:other' })).toContainText('Automated');
  await expect(page.getByRole('listitem', { name: 'human:e2e' })).toContainText('Human');
  await expect(page.getByRole('listitem', { name: 'agent:other' })).toContainText('Agent held ticket');
});

test('Force-releasing a live lease', async ({ page }) => {
  await page.goto('/agents');
  const agent = page.getByRole('listitem', { name: 'agent:other' });
  await agent.getByRole('button', { name: 'Force release Agent held ticket' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('agent:other');
  await expect(dialog).toContainText('Agent held ticket');
  await dialog.getByRole('textbox', { name: 'Reason' }).fill('stuck');
  await dialog.getByRole('button', { name: 'Force release' }).click();
  await expect(agent).toContainText('released by a human');
  await expect(agent.getByText('Agent held ticket')).toHaveCount(1);
});
