import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** The plugins content directory, resolved from the repo root. */
export const pluginContentDir = join(process.cwd(), 'src/sites/audiocontrol/content/plugins');

/**
 * Every plugin entry directory, sorted. Tests iterate this rather than a
 * hand-written list so a new plugin gets the same checks automatically.
 */
export function pluginSlugs(): string[] {
  return readdirSync(pluginContentDir)
    .filter((name) => statSync(join(pluginContentDir, name)).isDirectory())
    .sort();
}
