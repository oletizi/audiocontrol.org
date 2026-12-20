import { describe, it, expect } from 'vitest';
import {
  downloadUrl,
  releasePageUrl,
  feedbackUrl,
  pluginFactsSchema,
  pluginPlatforms,
  pluginFormats,
  buildLabel,
} from '@/sites/audiocontrol/lib/plugins';

const macBuild = {
  platform: 'macOS',
  asset: 'acfx_plugin_a_type_encoder-macOS.zip',
  formats: ['AU', 'VST3', 'CLAP'],
  installDirs: [{ format: 'AU', dir: '~/Library/Audio/Plug-Ins/Components/' }],
};

const linuxBuild = {
  platform: 'Linux',
  arch: 'x86-64',
  asset: 'acfx_plugin_a_type_encoder-Linux-x86_64.zip',
  formats: ['VST3', 'CLAP'],
  installDirs: [{ format: 'CLAP', dir: '~/.clap/' }],
  requirements: 'glibc 2.35 or newer, fontconfig and freetype.',
};

const validFacts = {
  name: 'A-Type Encoder',
  tagline: 'Four-band A-type noise-reduction encoder',
  description: 'An experimental A-type encoder plugin for macOS and Linux.',
  status: 'experimental',
  release: { tag: 'a-type-encoder-2026-12-19', date: '2026-12-19' },
  builds: [macBuild, linuxBuild],
  heroImageKind: 'screenshot',
  heroAlt: 'The A-Type Encoder plugin panel',
  order: 1,
};

describe('plugin URL derivation', () => {
  it('builds the direct asset download URL from tag and asset', () => {
    expect(
      downloadUrl('a-type-encoder-2026-12-19', 'acfx_plugin_a_type_encoder-macOS.zip'),
    ).toBe(
      'https://github.com/audiocontrol-org/acfx/releases/download/a-type-encoder-2026-12-19/acfx_plugin_a_type_encoder-macOS.zip',
    );
  });

  it('builds the release page URL from a tag', () => {
    expect(releasePageUrl('acfx-plugins-readme-2026-08-27')).toBe(
      'https://github.com/audiocontrol-org/acfx/releases/tag/acfx-plugins-readme-2026-08-27',
    );
  });

  it('builds a feedback issue URL with the plugin name as the title prefix', () => {
    expect(feedbackUrl('Breathing Canyon')).toBe(
      'https://github.com/audiocontrol-org/acfx/issues/new?title=Breathing%20Canyon%3A%20',
    );
  });

  it('encodes reserved characters in the feedback title', () => {
    expect(feedbackUrl('Bits & Pieces')).toContain('title=Bits%20%26%20Pieces%3A%20');
  });
});

describe('pluginFactsSchema', () => {
  it('accepts a complete entry with two builds', () => {
    expect(pluginFactsSchema.safeParse(validFacts).success).toBe(true);
  });

  it('accepts a single build with no arch or requirements', () => {
    expect(pluginFactsSchema.safeParse({ ...validFacts, builds: [macBuild] }).success).toBe(true);
  });

  it('rejects an entry with no builds', () => {
    expect(pluginFactsSchema.safeParse({ ...validFacts, builds: [] }).success).toBe(false);
  });

  it('rejects a build with no asset, naming the field', () => {
    const { asset: _asset, ...build } = macBuild;
    const result = pluginFactsSchema.safeParse({ ...validFacts, builds: [build] });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path)).toContainEqual(['builds', 0, 'asset']);
  });

  it('rejects a build with an empty formats list', () => {
    const builds = [{ ...macBuild, formats: [] }];
    expect(pluginFactsSchema.safeParse({ ...validFacts, builds }).success).toBe(false);
  });

  it('rejects a build with no install folders', () => {
    const builds = [{ ...macBuild, installDirs: [] }];
    expect(pluginFactsSchema.safeParse({ ...validFacts, builds }).success).toBe(false);
  });

  it('rejects two builds for the same platform', () => {
    const builds = [macBuild, { ...macBuild, asset: 'other.zip' }];
    expect(pluginFactsSchema.safeParse({ ...validFacts, builds }).success).toBe(false);
  });

  it('rejects a release date not in YYYY-MM-DD form', () => {
    const release = { ...validFacts.release, date: '2026/12/19' };
    expect(pluginFactsSchema.safeParse({ ...validFacts, release }).success).toBe(false);
  });
});

describe('platform and format summaries', () => {
  const facts = pluginFactsSchema.parse(validFacts);

  it('lists platforms in build order', () => {
    expect(pluginPlatforms(facts)).toEqual(['macOS', 'Linux']);
  });

  it('lists each format once, in first-seen order', () => {
    expect(pluginFormats(facts)).toEqual(['AU', 'VST3', 'CLAP']);
  });

  it('names a build by platform and, when given, its architecture', () => {
    expect(buildLabel(facts.builds[0])).toBe('macOS');
    expect(buildLabel(facts.builds[1])).toBe('Linux x86-64');
  });
});
