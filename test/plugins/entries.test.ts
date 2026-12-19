import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { pluginFactsSchema } from '@/sites/audiocontrol/lib/plugins';

const contentDir = join(__dirname, '../../src/sites/audiocontrol/content/plugins');
const slugs = ['a-type-encoder', 'breathing-canyon', 'reverse-reverb'];

function readEntry(slug: string): { frontmatter: Record<string, unknown>; body: string } {
  const source = readFileSync(join(contentDir, slug, 'index.md'), 'utf-8');
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${slug}/index.md has no frontmatter block`);
  return { frontmatter: parse(match[1]), body: match[2] };
}

describe.each(slugs)('plugin entry %s', (slug) => {
  it('has frontmatter facts that validate', () => {
    const { heroImage: _hero, shareImage: _share, ...facts } = readEntry(slug).frontmatter;
    const result = pluginFactsSchema.safeParse(facts);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it('names hero and share images that exist beside it', () => {
    const { frontmatter } = readEntry(slug);
    for (const key of ['heroImage', 'shareImage']) {
      const value = frontmatter[key];
      expect(typeof value, `${key} must be a path`).toBe('string');
      expect(existsSync(join(contentDir, slug, String(value)))).toBe(true);
    }
  });

  it('never uses the Dolby trademark', () => {
    const source = readFileSync(join(contentDir, slug, 'index.md'), 'utf-8');
    expect(source).not.toMatch(/dolby/i);
  });
});
