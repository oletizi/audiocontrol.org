import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadPluginOgPages } from '../../scripts/og/plugin-pages';

const realContentDir = join(__dirname, '../../src/sites/audiocontrol/content/plugins');

const validFrontmatter = `---
name: Test Plugin
tagline: A test tagline.
description: A test description.
status: experimental
release:
  tag: test-2026-01-01
  date: "2026-01-01"
builds:
  - platform: macOS
    asset: test.zip
    formats: [AU]
    installDirs:
      - format: AU
        dir: ~/Library/Audio/Plug-Ins/Components/
heroImage: ./hero.png
shareImage: ./share.png
heroImageKind: screenshot
heroAlt: A test image.
order: 1
---

Body.
`;

describe('loadPluginOgPages against the real entries', () => {
  it('returns the index page and one page per plugin, each with a real background', () => {
    const pages = loadPluginOgPages(realContentDir);
    expect(pages.map((p) => p.slug).sort()).toEqual([
      'plugins',
      'plugins-a-type-encoder',
      'plugins-breathing-canyon',
      'plugins-reverse-reverb',
    ]);
    const plugin = pages.find((p) => p.slug === 'plugins-a-type-encoder');
    expect(plugin?.title).toBe('A-Type Encoder');
    expect(plugin?.subtitle).toBe('A four-band A-type noise-reduction encoder, as a plugin.');
    for (const page of pages.filter((p) => p.slug !== 'plugins')) {
      expect(page.backgroundImage && existsSync(page.backgroundImage)).toBe(true);
    }
  });
});

describe('loadPluginOgPages against broken fixtures', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'og-plugins-'));
    mkdirSync(join(dir, 'broken-entry'));
    copyFileSync(join(realContentDir, 'a-type-encoder/share.png'), join(dir, 'broken-entry/share.png'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('throws naming the entry and the field when a fact is missing', () => {
    writeFileSync(join(dir, 'broken-entry/index.md'), validFrontmatter.replace('tagline: A test tagline.\n', ''));
    expect(() => loadPluginOgPages(dir)).toThrow(/broken-entry[\s\S]*tagline/);
  });

  it('throws naming the file when the share image is missing', () => {
    writeFileSync(join(dir, 'broken-entry/index.md'), validFrontmatter.replace('./share.png', './missing.png'));
    expect(() => loadPluginOgPages(dir)).toThrow(/missing\.png/);
  });
});
