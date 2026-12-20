/**
 * Fetch a TTF for satori. Every audiocontrol build depends on this, so a
 * failed fetch must say which URL failed and why, not hand an HTML error
 * page to satori as font data.
 */
export async function fetchFont(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`font fetch failed: ${response.status} ${response.statusText} ${url}`);
  }
  return response.arrayBuffer();
}
