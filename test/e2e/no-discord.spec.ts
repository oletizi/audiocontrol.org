import { test, expect } from '@playwright/test';

const baseUrl = process.env.PREVIEW_URL ?? 'http://localhost:4321';

// Discord is not monitored, so no page may send visitors there.
for (const path of ['/', '/plugins/', '/plugins/a-type-encoder/', '/blog/']) {
  test(`${path} has no Discord link`, async ({ page }) => {
    await page.goto(baseUrl + path);
    await expect(page.locator('a[href*="discord"]')).toHaveCount(0);
  });
}
