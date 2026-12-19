/** One share (Open Graph) image to render: `public/images/og/<slug>.png`. */
export interface PageConfig {
  slug: string;
  title: string;
  subtitle?: string;
  /** Absolute path to the background image; omitted for a plain dark card. */
  backgroundImage?: string;
}
