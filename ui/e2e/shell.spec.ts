import { expect, test } from './test';

test('Connecting to a local server', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Screens' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Screens' }).getByText(/tektite-e2e-/)).toBeVisible();
});

test('The sidebar lists every screen', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Screens' });
  await nav.getByRole('link', { name: 'Health' }).click();
  await expect(page).toHaveURL(/\/health$/);
  await expect(nav.getByRole('link', { name: 'Health' })).toHaveAttribute('aria-current', 'page');
});

test('Finding a node', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const input = page.getByRole('textbox', { name: 'Search screens and nodes' });
  await expect(input).toBeFocused();
  await input.fill('retry');
  await expect(page.getByRole('option', { name: /Retry failed uploads/ })).toBeVisible();
  await expect(page.getByRole('option', { name: /Retry policy/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(input).toBeHidden();
});
