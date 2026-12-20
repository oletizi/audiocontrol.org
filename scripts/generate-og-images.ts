import satori from 'satori';
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { PageConfig } from './og/page-config';
import { loadPluginOgPages } from './og/plugin-pages';
import { fetchFont } from './og/font';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Height of the dimmed band behind share-card text over an image (lower third plus a margin).
const LOWER_BAND_HEIGHT = 250;

// Inter from Google Fonts (satori needs TTF, not woff2)
const INTER_TTF_URL =
  'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYAZFhjQ.ttf';

// Convert favicon SVG to PNG data URI for embedding in satori
async function loadLogoDataUri(): Promise<string> {
  const svgPath = join(rootDir, 'src/sites/audiocontrol/public/favicon.svg');
  const pngBuffer = await sharp(svgPath)
    .resize(32, 32)
    .png()
    .toBuffer();
  return `data:image/png;base64,${pngBuffer.toString('base64')}`;
}

/** Absolute path of a file under the audiocontrol site's `public/` folder. */
function publicPath(relative: string): string {
  return join(rootDir, 'src/sites/audiocontrol/public', relative);
}

// Define pages that need OG images
const pages: PageConfig[] = [
  // Homepage - use editor screenshot as background
  {
    slug: 'index',
    title: 'audiocontrol.org',
    subtitle: 'Free Web Editors for Vintage Roland & Akai Samplers and Synthesizers',
    backgroundImage: publicPath('images/s330-screenshot.png'),
  },
  // Blog posts
  {
    slug: 'blog-free-roland-s330-sampler-editor',
    title: 'A Free, Open Source Web Editor for the Roland S-330 Sampler',
    backgroundImage: publicPath('images/s330-editor-thumbnail.jpg'),
  },
  {
    slug: 'blog-roland-s-series-samplers',
    title: 'The Roland S-Series Samplers',
    subtitle: 'A Complete Guide to the S-330, S-550, S-770, and W-30',
    backgroundImage: publicPath('images/s550-thumbnail.jpg'),
  },
  {
    slug: 'blog-roland-s330-sampler-editor-feb-2026-update',
    title: "What's New in the Roland S-330 Web Editor",
    subtitle: 'February 2026 Update',
    backgroundImage: publicPath('images/s330-editor-thumbnail.jpg'),
  },
  // Hardware pages
  {
    slug: 'roland-s330',
    title: 'Roland S-330',
    subtitle: '12-bit Rack Sampler (1987)',
    backgroundImage: publicPath('images/s330-thumbnail.jpg'),
  },
  {
    slug: 'roland-s550',
    title: 'Roland S-550',
    subtitle: '12-bit Sampler with Video Output (1987)',
    backgroundImage: publicPath('images/s550-thumbnail.jpg'),
  },
  {
    slug: 'roland-s770',
    title: 'Roland S-770',
    subtitle: '16-bit Professional Sampler (1989)',
    backgroundImage: publicPath('images/s770-thumbnail.jpg'),
  },
  {
    slug: 'roland-w30',
    title: 'Roland W-30',
    subtitle: 'Music Workstation (1989)',
    backgroundImage: publicPath('images/w30-thumbnail.jpg'),
  },
  // Docs
  {
    slug: 'docs-roland-samplers-s-330',
    title: 'Roland S-330 Documentation',
    subtitle: 'Technical Reference & User Guide',
    backgroundImage: publicPath('images/s330-editor-thumbnail.jpg'),
  },
  // Accessories
  {
    slug: 'roland-s330-mu-1-mouse',
    title: 'Roland MU-1 Mouse',
    subtitle: 'Mouse Controller for S-330',
    backgroundImage: publicPath('images/mu-1-thumbnail.jpg'),
  },
  {
    slug: 'roland-s330-rc-100',
    title: 'Roland RC-100',
    subtitle: 'Remote Controller for S-330',
    backgroundImage: publicPath('images/rc-100-thumbnail.jpg'),
  },
];

async function generateOgImage(page: PageConfig, fontData: ArrayBuffer, logoDataUri: string): Promise<void> {
  // If there's a background image, we'll composite the text overlay on top
  const hasBackground = !!page.backgroundImage;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          // Over an image, the text sits in the bottom third, just above the
          // wordmark, so the centre of the image stays clear.
          justifyContent: hasBackground ? 'flex-end' : 'center',
          background: hasBackground ? 'transparent' : '#0a0a0a',
          padding: hasBackground ? '60px 80px 116px' : '60px 80px',
          fontFamily: 'Inter',
        },
        children: [
          // Over an image, a vertical gradient confined to the lower third dims
          // only the band behind the text; the rest of the image is untouched.
          hasBackground
            ? {
                type: 'div',
                props: {
                  style: {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${LOWER_BAND_HEIGHT}px`,
                    background:
                      'linear-gradient(180deg, rgba(10, 8, 6, 0) 0%, rgba(10, 8, 6, 0.45) 30%, rgba(10, 8, 6, 0.65) 100%)',
                  },
                },
              }
            : null,
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: hasBackground ? '12px' : '20px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: hasBackground ? '46px' : page.subtitle ? '52px' : '60px',
                      fontWeight: 700,
                      color: '#e0e0e0',
                      textShadow: hasBackground ? '0 2px 14px rgba(10, 8, 6, 0.9), 0 0 4px rgba(10, 8, 6, 0.7)' : 'none',
                      lineHeight: 1.2,
                      maxWidth: hasBackground ? '1040px' : '1000px',
                    },
                    children: page.title,
                  },
                },
                page.subtitle
                  ? {
                      type: 'div',
                      props: {
                        style: {
                          fontSize: hasBackground ? '28px' : '32px',
                          fontWeight: 700,
                          color: '#b8aea2',
                          textShadow: hasBackground ? '0 2px 14px rgba(10, 8, 6, 0.9), 0 0 4px rgba(10, 8, 6, 0.7)' : 'none',
                          lineHeight: 1.3,
                          maxWidth: hasBackground ? '1040px' : '1000px',
                        },
                        children: page.subtitle,
                      },
                    }
                  : null,
              ].filter(Boolean),
            },
          },
          {
            type: 'div',
            props: {
              style: {
                position: 'absolute',
                bottom: '60px',
                left: '80px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              },
              children: [
                {
                  type: 'img',
                  props: {
                    src: logoDataUri,
                    width: 32,
                    height: 32,
                    style: {
                      width: '32px',
                      height: '32px',
                    },
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '24px',
                      fontWeight: 700,
                      color: hasBackground ? '#b8aea2' : '#666666',
                      textShadow: hasBackground ? '0 2px 14px rgba(10, 8, 6, 0.9), 0 0 4px rgba(10, 8, 6, 0.7)' : 'none',
                    },
                    children: 'audiocontrol.org',
                  },
                },
              ],
            },
          },
        ].filter(Boolean),
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Inter',
          data: fontData,
          weight: 700,
          style: 'normal',
        },
      ],
    }
  );

  const outputDir = join(rootDir, 'src/sites/audiocontrol/public/images/og');
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  let png: Buffer;

  if (page.backgroundImage) {
    // Composite text overlay on top of background image
    const backgroundPath = page.backgroundImage;
    const overlay = await sharp(Buffer.from(svg)).png().toBuffer();

    png = await sharp(backgroundPath)
      .resize(1200, 630, { fit: 'cover', position: 'center' })
      .composite([{ input: overlay, blend: 'over' }])
      .png()
      .toBuffer();
  } else {
    png = await sharp(Buffer.from(svg)).png().toBuffer();
  }

  const outputPath = join(outputDir, `${page.slug}.png`);
  writeFileSync(outputPath, png);
  console.log(`Generated: ${outputPath}`);
}

async function main(): Promise<void> {
  console.log('Generating OG images...\n');

  console.log('Loading font...');
  const fontData = await fetchFont(INTER_TTF_URL);

  console.log('Loading logo...');
  const logoDataUri = await loadLogoDataUri();

  const pluginPages = loadPluginOgPages(join(rootDir, 'src/sites/audiocontrol/content/plugins'));
  for (const page of [...pages, ...pluginPages]) {
    await generateOgImage(page, fontData, logoDataUri);
  }

  console.log('\nDone!');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
