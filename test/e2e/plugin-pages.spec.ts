import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import {
  ACFX_REPO_URL,
  downloadUrl,
  feedbackUrl,
  pluginFactsSchema,
  releasePageUrl,
  type PluginFacts,
} from '../../src/sites/audiocontrol/lib/plugins';

/**
 * Runs against a running audiocontrol dev server (the Netlify adapter does
 * not support `astro preview`):
 *   npx astro dev --config astro.audiocontrol.config.mjs
 * PREVIEW_URL overrides the default address.
 */
const baseUrl = process.env.PREVIEW_URL ?? 'http://localhost:4321';
const contentDir = join(process.cwd(), 'src/sites/audiocontrol/content/plugins');
const slugs = ['a-type-encoder', 'breathing-canyon', 'reverse-reverb'];

function facts(slug: string): PluginFacts {
  const source = readFileSync(join(contentDir, slug, 'index.md'), 'utf-8');
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${slug}/index.md has no frontmatter block`);
  const { heroImage: _h, shareImage: _s, ...rest } = parse(match[1]);
  return pluginFactsSchema.parse(rest);
}

for (const slug of slugs) {
  test.describe(`plugin page ${slug}`, () => {
    const plugin = facts(slug);
    const url = `${baseUrl}/plugins/${slug}/`;

    test('download link points straight at the release asset', async ({ page }) => {
      await page.goto(url);
      const link = page.getByRole('link', { name: /download for macos/i });
      await expect(link).toHaveAttribute('href', downloadUrl(plugin.release));
      await expect(link).toHaveAttribute('download', '');
    });

    test('links to feedback, the release notes and the acfx repo', async ({ page }) => {
      await page.goto(url);
      await expect(page.locator(`a[href="${feedbackUrl(plugin.name)}"]`)).toHaveCount(1);
      await expect(page.locator(`a[href="${releasePageUrl(plugin.release.tag)}"]`).first()).toBeVisible();
      await expect(page.locator(`a[href="${ACFX_REPO_URL}"]`).first()).toBeVisible();
    });

    test('shows every install folder and known limit', async ({ page }) => {
      await page.goto(url);
      const text = await page.locator('main').innerText();
      for (const { dir } of plugin.installDirs) expect(text).toContain(dir);
      for (const limit of plugin.knownLimits ?? []) expect(text).toContain(limit);
    });

    test('declares its own share image', async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://audiocontrol.org/images/og/plugins-${slug}.png`,
      );
    });

    test('says it is experimental above the fold on desktop', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(url);
      const status = page.getByText(/experimental/i).first();
      await expect(status).toBeInViewport();
    });

    test('on a phone, download is visible without scrolling and nothing overflows', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(url);
      await expect(page.getByRole('link', { name: /download for macos/i })).toBeInViewport();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(375);
    });

    if (plugin.heroImageKind === 'illustration') {
      test('labels an illustration as an illustration', async ({ page }) => {
        await page.goto(url);
        const figure = page.locator('figure.plugin-hero-figure');
        await expect(figure.locator('figcaption')).toContainText(/illustration/i);
        await expect(figure.locator('img')).not.toHaveAttribute('alt', /screenshot/i);
      });
    }
  });
}

test.describe('plugins index and navigation', () => {
  test('lists the three plugins in order, each linking to its page', async ({ page }) => {
    await page.goto(`${baseUrl}/plugins/`);
    const cards = page.locator('main a.plugin-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(0)).toHaveAttribute('href', '/plugins/a-type-encoder/');
    await expect(cards.nth(1)).toHaveAttribute('href', '/plugins/breathing-canyon/');
    await expect(cards.nth(2)).toHaveAttribute('href', '/plugins/reverse-reverb/');
    await expect(cards.nth(0)).toContainText('A-Type Encoder');
  });

  test('declares the index share image', async ({ page }) => {
    await page.goto(`${baseUrl}/plugins/`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://audiocontrol.org/images/og/plugins.png',
    );
  });

  test('header links to the plugins index on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${baseUrl}/`);
    await expect(page.locator('#site-nav a[href="/plugins/"]')).toHaveText('Plugins');
  });

  test('header links to the plugins index from the phone menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${baseUrl}/`);
    await page.locator('.nav-toggle').click();
    await expect(page.locator('#site-nav a[href="/plugins/"]')).toBeVisible();
  });
});
