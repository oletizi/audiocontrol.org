import { describe, it, expect } from 'vitest';
import { fetchFont } from '../../scripts/og/font';

describe('fetchFont', () => {
  it('names the status and URL when the font cannot be fetched', async () => {
    const url = 'https://fonts.gstatic.com/s/inter/v18/no-such-font-file.ttf';
    await expect(fetchFont(url)).rejects.toThrow(/font fetch failed: 404 .*no-such-font-file\.ttf/);
  });

  it('returns the font bytes when the fetch succeeds', async () => {
    const url =
      'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYAZFhjQ.ttf';
    const data = await fetchFont(url);
    expect(data.byteLength).toBeGreaterThan(10_000);
  });
});
