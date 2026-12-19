import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { downloadUrl, pluginFactsSchema } from '@/sites/audiocontrol/lib/plugins';

const contentDir = join(__dirname, '../../src/sites/audiocontrol/content/plugins');
const slugs = ['a-type-encoder', 'breathing-canyon', 'reverse-reverb'];

describe.each(slugs)('download link for %s', (slug) => {
  it('resolves to the release asset', async () => {
    const source = readFileSync(join(contentDir, slug, 'index.md'), 'utf-8');
    const match = source.match(/^---\n([\s\S]*?)\n---/);
    if (!match) throw new Error(`${slug}/index.md has no frontmatter block`);
    const { heroImage: _h, shareImage: _s, ...facts } = parse(match[1]);
    const { release } = pluginFactsSchema.parse(facts);
    const response = await fetch(downloadUrl(release), { method: 'HEAD', redirect: 'follow' });
    expect(response.status).toBe(200);
  });
});
