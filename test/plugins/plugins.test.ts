import { describe, it, expect } from 'vitest';
import {
  downloadUrl,
  releasePageUrl,
  feedbackUrl,
  pluginFactsSchema,
} from '@/sites/audiocontrol/lib/plugins';

const validFacts = {
  name: 'A-Type Encoder',
  tagline: 'Four-band A-type noise-reduction encoder',
  description: 'An experimental A-type encoder plugin for macOS.',
  status: 'experimental',
  platform: 'macOS',
  formats: ['AU', 'VST3', 'CLAP'],
  release: {
    tag: 'a-type-encoder-2026-12-19',
    asset: 'acfx_plugin_a_type_encoder-macOS.zip',
    date: '2026-12-19',
  },
  heroImageKind: 'screenshot',
  heroAlt: 'The A-Type Encoder plugin panel',
  installDirs: [{ format: 'AU', dir: '~/Library/Audio/Plug-Ins/Components/' }],
  order: 1,
};

describe('plugin URL derivation', () => {
  it('builds the direct asset download URL from tag and asset', () => {
    expect(
      downloadUrl({
        tag: 'a-type-encoder-2026-12-19',
        asset: 'acfx_plugin_a_type_encoder-macOS.zip',
        date: '2026-12-19',
      }),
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
  it('accepts a complete entry', () => {
    expect(pluginFactsSchema.safeParse(validFacts).success).toBe(true);
  });

  it('rejects an entry with no release asset, naming the field', () => {
    const { asset: _asset, ...release } = validFacts.release;
    const result = pluginFactsSchema.safeParse({ ...validFacts, release });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path)).toContainEqual(['release', 'asset']);
  });

  it('rejects an empty formats list', () => {
    expect(pluginFactsSchema.safeParse({ ...validFacts, formats: [] }).success).toBe(false);
  });

  it('rejects a release date not in YYYY-MM-DD form', () => {
    const release = { ...validFacts.release, date: '2026/12/19' };
    expect(pluginFactsSchema.safeParse({ ...validFacts, release }).success).toBe(false);
  });
});
