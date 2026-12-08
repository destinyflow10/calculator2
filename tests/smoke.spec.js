import { expect, test } from '@playwright/test';

test('loads the app with Tip Calculator title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Tip Calculator');
  await expect(page.getByRole('heading', { name: 'Tip Calculator' })).toBeVisible();
});
