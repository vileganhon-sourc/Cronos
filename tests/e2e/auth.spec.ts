import { test, expect } from '@playwright/test';

test.describe('Auth Flow & Route Protection E2E', () => {
  test('redirects unauthenticated users from protected dashboard to login', async ({ page }) => {
    // Attempt to access dashboard without session
    await page.goto('/');

    // Middleware must redirect to /login
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: 'Cronos', exact: true }).first()).toBeVisible();
  });

  test('redirects unauthenticated users from /aguardando-aprovacao to login', async ({ page }) => {
    // Attempt to access pending page directly without session
    await page.goto('/aguardando-aprovacao');

    // Middleware must redirect directly to /login
    await expect(page).toHaveURL(/\/login/);
  });

  test('renders login page with all essential form elements', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitBtn).toBeVisible();
    await expect(submitBtn).toContainText('Entrar no Cronos');
  });

  test('allows toggling between sign in and sign up modes', async ({ page }) => {
    await page.goto('/login');

    // Click switch tab to sign up
    const signUpTab = page.getByRole('button', { name: 'Criar Conta', exact: true });
    await expect(signUpTab).toBeVisible();
    await signUpTab.click();

    // Now full name input must appear and button changes text
    const fullNameInput = page.locator('input[placeholder*="nome"]');
    await expect(fullNameInput).toBeVisible();
    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toContainText('Criar Conta e Começar');

    // Toggle back to sign in
    const signInTab = page.getByRole('button', { name: 'Entrar', exact: true });
    await signInTab.click();
    await expect(submitBtn).toContainText('Entrar no Cronos');
  });
});
