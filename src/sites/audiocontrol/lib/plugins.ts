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
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'release.date must be YYYY-MM-DD'),
});

const formatSchema = z.enum(['AU', 'VST3', 'CLAP', 'Standalone']);

/** One downloadable build of a release: one zip for one platform. */
const buildSchema = z.object({
  platform: z.enum(['macOS', 'Linux']),
  /** Shown after the platform name when the build is for one CPU, e.g. "x86-64". */
  arch: z.string().min(1).optional(),
  asset: z.string().min(1),
  formats: z.array(formatSchema).min(1),
  installDirs: z.array(z.object({ format: z.string().min(1), dir: z.string().min(1) })).min(1),
  /** What the system needs before the build will load, as a sentence. */
  requirements: z.string().min(1).optional(),
});

export const pluginFactsSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  status: z.literal('experimental'),
  release: releaseSchema,
  builds: z
    .array(buildSchema)
    .min(1)
    .refine(
      (builds) => new Set(builds.map((b) => b.platform)).size === builds.length,
      'each platform may have only one build',
    ),
  heroImageKind: z.enum(['screenshot', 'illustration']),
  heroAlt: z.string().min(1),
  knownLimits: z.array(z.string().min(1)).optional(),
  order: z.number().int(),
});

export type PluginFacts = z.infer<typeof pluginFactsSchema>;
export type PluginBuild = PluginFacts['builds'][number];
export type PluginPlatform = PluginBuild['platform'];
export type PluginFormat = PluginBuild['formats'][number];

/** Direct download of a release asset: a click starts the download. */
export function downloadUrl(tag: string, asset: string): string {
  return `${ACFX_REPO_URL}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(asset)}`;
}

/** "macOS", or "Linux x86-64" when the build names an architecture. */
export function buildLabel(build: PluginBuild): string {
  return build.arch ? `${build.platform} ${build.arch}` : build.platform;
}

export function pluginPlatforms(plugin: PluginFacts): PluginPlatform[] {
  return plugin.builds.map((b) => b.platform);
}

/** Every format any build ships, each once, in first-seen order. */
export function pluginFormats(plugin: PluginFacts): PluginFormat[] {
  return [...new Set(plugin.builds.flatMap((b) => b.formats))];
}

export function releasePageUrl(tag: string): string {
  return `${ACFX_REPO_URL}/releases/tag/${encodeURIComponent(tag)}`;
}

/** New GitHub issue on acfx with the title pre-filled as "<name>: ". */
export function feedbackUrl(name: string): string {
  return `${ACFX_REPO_URL}/issues/new?title=${encodeURIComponent(`${name}: `)}`;
}
