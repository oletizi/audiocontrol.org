import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';
import { pluginFactsSchema } from '@/sites/audiocontrol/lib/plugins';
import type { PageConfig } from './page-config';

const INDEX_PAGE: PageConfig = {
  slug: 'plugins',
  title: 'Plugins',
  subtitle: 'Experimental audio plugins for macOS from the acfx project',
};

function readFrontmatter(entryDir: string): Record<string, unknown> {
  const file = join(entryDir, 'index.md');
  const source = readFileSync(file, 'utf-8');
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${file}: no frontmatter block`);
  const data: unknown = parse(match[1]);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(`${file}: frontmatter is not a mapping`);
  }
  return Object.fromEntries(Object.entries(data));
}

function pluginPage(contentDir: string, slug: string): PageConfig {
  const entryDir = join(contentDir, slug);
  const { heroImage: _heroImage, shareImage, ...rest } = readFrontmatter(entryDir);

  const result = pluginFactsSchema.safeParse(rest);
  if (!result.success) {
    const fields = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`plugin entry "${slug}" has invalid frontmatter — ${fields}`);
  }

  if (typeof shareImage !== 'string' || shareImage.length === 0) {
    throw new Error(`plugin entry "${slug}" has no shareImage path`);
  }
  const backgroundImage = resolve(entryDir, shareImage);
  if (!existsSync(backgroundImage)) {
    throw new Error(`plugin entry "${slug}": shareImage ${shareImage} not found at ${backgroundImage}`);
  }

  return {
    slug: `plugins-${slug}`,
    title: result.data.name,
    subtitle: result.data.tagline,
    backgroundImage,
  };
}

/**
 * Share-image configs for `/plugins/` and every `/plugins/<slug>/`, read from
 * the same `content/plugins/<slug>/index.md` entries the pages render, so the
 * name, tagline and image are written in one place.
 */
export function loadPluginOgPages(contentDir: string): PageConfig[] {
  const slugs = readdirSync(contentDir).filter((name) =>
    statSync(join(contentDir, name)).isDirectory(),
  );
  return [INDEX_PAGE, ...slugs.map((slug) => pluginPage(contentDir, slug))];
}
