import { expect, test } from '@playwright/test';

test.describe('Vexa Svelte critical user flows', () => {
  test('login honors safe ?redirect= and blocks open redirects like //evil.com', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Safe internal redirect
    await page.goto('/auth/login?redirect=/pages/settings', { waitUntil: 'domcontentloaded' });
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/pages\/settings$/);

    // Open-redirect attempt must be rejected and fall back to /dashboards/analytics
    await page.goto('/auth/login?redirect=//evil.com', { waitUntil: 'domcontentloaded' });
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/dashboards\/analytics$/);
  });

  test('floating notched-border labels on /pages/settings are visible and float on focus', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/pages/settings', { waitUntil: 'domcontentloaded' });

    const firstInput = page.locator('#set-first');
    const floatingLabel = page.locator('label.vexa-floating-label[for="set-first"]');

    await expect(firstInput).toBeVisible();
    await expect(floatingLabel).toBeVisible();

    await firstInput.focus();
    await expect(firstInput).toBeFocused();
    await expect(floatingLabel).toBeVisible();
  });

  test('theme toggle updates data-theme attribute and persists across reload', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dashboards/analytics', { waitUntil: 'domcontentloaded' });

    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const targetMode = initialTheme === 'light' ? 'Dark' : 'Light';
    const expectedTheme = targetMode.toLowerCase();

    await page.locator('button[aria-label="Theme & Palette"]').click();
    await page.getByRole('button', { name: targetMode, exact: true }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', expectedTheme);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', expectedTheme);
  });

  test('DataTable search on /ui/tables filters rows with zero console or page errors', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('ERR_NAME_NOT_RESOLVED') && !text.includes('ERR_INTERNET_DISCONNECTED')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.goto('/ui/tables', { waitUntil: 'domcontentloaded' });

    const searchInput = page.locator('input[placeholder*="Search name"]').first();
    await expect(searchInput).toBeVisible();

    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible();
    const initialCount = await rows.count();
    expect(initialCount).toBeGreaterThan(1);

    await searchInput.fill('zzz-no-such-member-xyz');
    await expect(rows).toHaveCount(1);

    await searchInput.fill('');
    await expect(rows).toHaveCount(initialCount);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('keyboard accessibility: Ctrl+K opens Command Palette, Escape closes it, skip link exists', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dashboards/analytics', { waitUntil: 'domcontentloaded' });

    const skipLink = page.locator('.vexa-skip-link');
    await expect(skipLink).toBeAttached();

    await page.keyboard.press('Control+k');
    const dialogInput = page.locator('input[placeholder*="Search"], input[placeholder*="Cari"]').first();
    await expect(dialogInput).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialogInput).toBeHidden();
  });
});
