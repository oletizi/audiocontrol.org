import { describe, it, expect } from 'vitest';
import { pluginSlugs } from './entry-slugs';

describe('pluginSlugs', () => {
  it('finds every plugin entry directory, so new entries are tested automatically', () => {
    expect(pluginSlugs()).toEqual(['a-type-encoder', 'breathing-canyon', 'reverse-reverb']);
  });
});
