import { z } from 'astro/zod';

/**
 * Facts about an acfx plugin, as written in the frontmatter of
 * `content/plugins/<slug>/index.md`. Image fields (`heroImage`, `shareImage`)
 * are added by the content collection with Astro's `image()` helper; this
 * schema holds everything else so the standalone OG-image script can validate
 * the same entries without the Astro runtime.
 */
export const ACFX_REPO_URL = 'https://github.com/audiocontrol-org/acfx';

const releaseSchema = z.object({
  tag: z.string().min(1),
  asset: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'release.date must be YYYY-MM-DD'),
});

export const pluginFactsSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  status: z.literal('experimental'),
  platform: z.literal('macOS'),
  formats: z.array(z.enum(['AU', 'VST3', 'CLAP', 'Standalone'])).min(1),
  release: releaseSchema,
  heroImageKind: z.enum(['screenshot', 'illustration']),
  heroAlt: z.string().min(1),
  installDirs: z.array(z.object({ format: z.string().min(1), dir: z.string().min(1) })).min(1),
  knownLimits: z.array(z.string().min(1)).optional(),
  order: z.number().int(),
});

export type PluginFacts = z.infer<typeof pluginFactsSchema>;
export type PluginRelease = PluginFacts['release'];

/** Direct download of the release asset: a click starts the download. */
export function downloadUrl(release: PluginRelease): string {
  return `${ACFX_REPO_URL}/releases/download/${encodeURIComponent(release.tag)}/${encodeURIComponent(release.asset)}`;
}

export function releasePageUrl(tag: string): string {
  return `${ACFX_REPO_URL}/releases/tag/${encodeURIComponent(tag)}`;
}

/** New GitHub issue on acfx with the title pre-filled as "<name>: ". */
export function feedbackUrl(name: string): string {
  return `${ACFX_REPO_URL}/issues/new?title=${encodeURIComponent(`${name}: `)}`;
}
