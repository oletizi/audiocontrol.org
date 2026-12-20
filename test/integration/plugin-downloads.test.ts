import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { downloadUrl, pluginFactsSchema } from '@/sites/audiocontrol/lib/plugins';
import { pluginContentDir, pluginSlugs } from '../plugins/entry-slugs';

const contentDir = pluginContentDir;
const slugs = pluginSlugs();

describe.each(slugs)('download links for %s', (slug) => {
  it('resolve to the release assets, one per build', async () => {
    const source = readFileSync(join(contentDir, slug, 'index.md'), 'utf-8');
    const match = source.match(/^---\n([\s\S]*?)\n---/);
    if (!match) throw new Error(`${slug}/index.md has no frontmatter block`);
    const { heroImage: _h, shareImage: _s, ...facts } = parse(match[1]);
    const { release, builds } = pluginFactsSchema.parse(facts);
    for (const build of builds) {
      const url = downloadUrl(release.tag, build.asset);
      const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
      expect(response.status, url).toBe(200);
    }
  });
});
