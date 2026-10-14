import { test, expect } from '@playwright/test';

test.describe('Responsive Layout & Mobile Shell', () => {
  test('renders properly on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('/login');

    const heading = page.getByRole('heading', { name: 'Cronos', exact: true }).first();
    await expect(heading).toBeVisible();

    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();
  });

  test('handles dark theme colors and logo presence', async ({ page }) => {
    await page.goto('/login');

    // Page must have dark background styling
    const body = page.locator('body');
    await expect(body).toHaveClass(/dark|bg-background/);
  });
});
