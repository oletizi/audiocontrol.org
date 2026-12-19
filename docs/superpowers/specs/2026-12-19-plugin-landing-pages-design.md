---
status: design — awaiting approval
---

# Plugin landing pages — design

## Intent and why

acfx (the cross-platform audio DSP platform, public at
[audiocontrol-org/acfx](https://github.com/audiocontrol-org/acfx)) has three plugins with
downloadable, signed and notarized macOS builds on GitHub releases, and no web presence
outside the repo. The first goal is **one landing page per plugin on audiocontrol.org that
is good to share on social media**: a link posted to a social feed should unfurl into an
attractive preview card, and the person who clicks it should be able to see what the
plugin is and download it right away.

Showing off the acfx platform itself, and a training site for learners, are later concerns;
each page carries a short "built on acfx" note, nothing more.

## Goals

- A landing page for each plugin:
  - `/plugins/a-type-encoder/`: A-Type Encoder, an experimental four-band A-type
    noise-reduction encoder (AU, VST3, CLAP).
  - `/plugins/breathing-canyon/`: Breathing Canyon, an experimental reverb inspired by
    the H3000 swept reverb, with pitch-shifted shimmer, a reverse mode, a modulated
    6-line tank, output filter + 4-band EQ and dynamics (AU, VST3, Standalone).
  - `/plugins/reverse-reverb/`: Reverse Reverb, an experimental lo-fi (16 kHz internal)
    reverse reverb that began as a firmware spike on a NUCLEO-F446RE board (AU, VST3,
    Standalone).
- A small `/plugins/` index listing the three, and a **Plugins** link in the site header.
- Above the fold on each page: plugin name, one-line tagline, hero image, an honest
  "experimental · macOS" status, the formats, and a **Download** button.
- **Download buttons start the download directly**: they link to the GitHub release
  *asset* (`https://github.com/audiocontrol-org/acfx/releases/download/<tag>/<file>`),
  not to the release page. (User decision.)
- Below the fold: what it does, install steps, known limits where the release lists them,
  how to give feedback, and a short "built on acfx" note linking to the repo and to the
  release page (for release notes and older builds).
- **Feedback goes to GitHub issues** on `audiocontrol-org/acfx` (user decision): a "Send
  feedback" link opens a new issue with the title pre-filled with the plugin name
  (`…/issues/new?title=<Plugin name>: `), derived from the entry, not typed by hand.
- A per-plugin social share image (Open Graph / Twitter `summary_large_image`) so shared
  links unfurl with the plugin's name and picture, not the generic site card.

## Non-goals

- No audio or video demos in this pass. The page layout leaves a natural place to add a
  clip later; nothing is built for it now.
- No acfx platform explainer, effect/lab catalogue, or training content.
- No homepage entry yet (user decision): the plugins are reached through the header
  **Plugins** link and the `/plugins/` index only.
- No Windows/Linux builds, no self-hosted downloads, no download analytics.
- No change to acfx itself or its releases.

## Anti-goals (would make this a failure even if it works)

- Passing off a mockup or an AI image as the plugin's real UI.
- Implying the plugins are finished products: every page says plainly they are
  experimental builds shared for feedback.
- Using the "Dolby" trademark in titles, taglines, URLs or share cards. acfx deliberately
  says "A-type"; the site follows suit.
- Baking editorial text into generated images (project rule): all titles and taglines are
  HTML on the page and code-rendered text on the share card.
- A download link that lands on a GitHub page instead of downloading.

## Constraints

- audiocontrol site conventions: Astro, `src/sites/audiocontrol/`, design tokens and
  vocabulary from `src/sites/audiocontrol/DESIGN-SYSTEM.md` (service-manual / flight
  instrumentation, amber primary, Departure Mono display). Any new global pattern (e.g. a
  download button or plugin hero) is recorded in that doc in the same commit.
- **REQUIRED: every piece of UI/UX work goes through the `frontend-design` plugin skill,
  with no exceptions.** That covers the plugin page template, hero, download button,
  `/plugins/` index and its cards, the header nav link, the share-card layout in the OG
  script, image cropping and framing, and any spacing, typography or color choice. Invoke
  the skill *before* writing any markup, styles or layout code. Nothing visual is
  hand-rolled outside it, even when it looks simple. Each plan task that touches UI names
  this as its first step.
- TypeScript strict; no fallbacks or mock data: a plugin entry missing a required field
  fails the build with a descriptive error rather than rendering a placeholder.
- Files stay under ~300–500 lines.
- Share images come from the existing `scripts/generate-og-images.ts` (satori + sharp,
  run by `npm run generate-og` before the audiocontrol build), with output in
  `src/sites/audiocontrol/public/images/og/` and entries added to `pages/og-preview.astro`.
- New pages go in the sitemap (`astro.audiocontrol.config.mjs`).

## Approaches considered

1. **A Markdown page per plugin** (like `pages/roland/s330/index.md` on `GuideLayout`).
   Fastest, but the download URL, formats and release tag get retyped in each page's
   prose and drift with every release (the A-Type Encoder shipped a new build the day this
   was written).
2. **A `plugins` content collection plus one page template.** *Chosen.* Each plugin is one
   Markdown file; its frontmatter holds the facts (name, tagline, release tag, asset file,
   formats, images), its body holds the description. One `/plugins/[slug]` route renders
   every page the same way; `/plugins/` lists them. A new release is a one-line
   frontmatter edit. Matches the existing `blog` collection pattern in `content.config.ts`.
3. **Hand-built Astro page per plugin.** Most layout freedom, but triplicates the hero,
   download, install and feedback blocks.

The user chose approach 2.

## Decided design

### Content collection

A `plugins` collection in `src/sites/audiocontrol/content.config.ts`, entries at
`src/sites/audiocontrol/content/plugins/<slug>/index.md` with co-located images (same
directory-per-entry shape as `blog`). Frontmatter, validated by a zod schema:

| Field | Notes |
|---|---|
| `name` | Display name, e.g. "Breathing Canyon" |
| `tagline` | One line for hero, index card and share card |
| `description` | SEO / `og:description` |
| `status` | `experimental` for all three now |
| `platform` | `macOS` (universal, signed + notarized) |
| `formats` | list, e.g. `[AU, VST3, CLAP]` |
| `release.tag` | e.g. `a-type-encoder-2026-12-19` |
| `release.asset` | asset file name, e.g. `acfx_plugin_a_type_encoder-macOS.zip` |
| `release.date` | release date |
| `heroImage` | co-located image via Astro `image()` |
| `heroImageKind` | `screenshot` or `illustration`, so an illustration is never presented as the UI |
| `installDirs` | the format → folder list from the release notes |
| `knownLimits` | optional list |

The download URL and release-page URL are **derived** from `release.tag` and
`release.asset`, never typed by hand.

Current values (from the GitHub releases as of this design):

| Plugin | Tag | Asset | Formats |
|---|---|---|---|
| A-Type Encoder | `a-type-encoder-2026-12-19` | `acfx_plugin_a_type_encoder-macOS.zip` | AU, VST3, CLAP |
| Breathing Canyon | `acfx-plugins-readme-2026-08-27` | `acfx_plugin_breathing_canyon-macOS.zip` | AU, VST3, Standalone |
| Reverse Reverb | `acfx-plugins-readme-2026-08-27` | `acfx_plugin_reverse_reverb-macOS.zip` | AU, VST3, Standalone |

### Pages

- `pages/plugins/[slug].astro`: renders one plugin. Uses the site `Layout` with the
  plugin's title, description and share image.
- `pages/plugins/index.astro`: lists the three plugins, reusing `ProjectCard` where it fits.
  (`ProjectCard`'s `status` union and its "Open Editor" CTA are editor-specific; the
  builder either extends it in a backward-compatible way or makes a sibling card, and
  records the choice in DESIGN-SYSTEM.md.)
- Header: add **Plugins** to the nav in `components/Header.astro`.

Rough shape of a plugin page:

```
PLUGIN · EXPERIMENTAL · macOS
Breathing Canyon
Swept reverb with shimmer and a reverse mode
[ hero image ]
[ Download for macOS ]   AU · VST3 · Standalone   · release notes ↗
──────────────
What it does · Install · Known limits · Feedback · Built on acfx
```

### Images

- **A-Type Encoder**: the real plugin screenshot supplied by the user (1860×1484; the
  first implementation step copies it from the conversation upload into
  `content/plugins/a-type-encoder/`). Crop
  off the bottom status strip ("real-time: unmeasured on this machine") and the thin
  right-edge border. A "Preset" hover tooltip covers part of the preset name; if no clean
  retake arrives, the share card crops below the header and the page uses the full shot.
- **Breathing Canyon**: a generated canyon image (the real UI was judged not attractive
  enough to lead with).
- **Reverse Reverb**: a generated underwater view looking up into a whirlpool.
- Generated images come from the existing feature-image pipeline (`/feature-image`), with
  no text in the image. They are marked `heroImageKind: illustration`.
- **The user approves the generated images before the pages ship** (user decision). Image
  generation runs first in the plan; options go to the user for a pick while the rest of the
  build proceeds, and the pages do not ship until the picks are in.

### Share images

*Designer's call:* the OG script reads each plugin's `index.md` frontmatter (via the
`yaml` package already in `package.json`) and resolves the co-located hero image, so name,
tagline and image have one source of truth; an entry it cannot read fails the script. The
script is already 266 lines, so the plugin-reading part goes in its own module.

Add one entry per plugin page (and one for `/plugins/`) to
`scripts/generate-og-images.ts`, using each hero image as the background and the plugin
name + tagline as code-rendered text. Add the pages to `og-preview.astro`.

### Process

*Designer's call:* this design doc and its superpowers plan (`docs/superpowers/plans/`)
take the place of the `docs/1.0/001-IN-PROGRESS/<slug>/` PRD and workplan, following the
user's choice of superpowers as the canonical discipline. Work stays on `feature/acfx`.

## Left to the builder

- Exact visual design of the hero, download button and index cards, done **only**
  through the `frontend-design` plugin skill (required; see Constraints) within the
  design system, recording any new global pattern in
  DESIGN-SYSTEM.md.
- Page copy, written with the `audiocontrol-voice` skill from the release notes and the
  acfx repo; no claims beyond what those sources state.
- Tests: a unit test that the download/release URLs derive correctly and that the schema
  rejects an entry missing a required field; build must pass.
