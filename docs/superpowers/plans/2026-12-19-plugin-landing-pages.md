# Plugin Landing Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Shareable landing pages on audiocontrol.org for the three acfx plugins (A-Type Encoder, Breathing Canyon, Reverse Reverb), with direct-download buttons, a `/plugins/` index, a header nav link and per-plugin share images.

**Architecture:** A `plugins` Astro content collection (one Markdown file per plugin, facts in frontmatter) rendered by one `/plugins/[slug]` route. A pure TypeScript module owns the frontmatter schema and every derived URL, so the Astro pages and the standalone OG-image script share one source of truth.

**Tech Stack:** Astro 5 content collections (`glob` loader, `image()`), `astro/zod`, `yaml`, satori + sharp (existing OG script), vitest, tsx.

**Spec:** `docs/superpowers/specs/2026-12-19-plugin-landing-pages-design.md`

## Global Constraints

- **REQUIRED: every piece of UI/UX work goes through the `frontend-design` plugin skill, with no exceptions.** Invoke it *before* writing any markup, styles or layout code: page template, hero, download button, index cards, header nav link, share-card layout, image cropping and framing, and every typography, color and spacing choice. Any sub-agent doing UI work is told this in its prompt.
- Read `src/sites/audiocontrol/DESIGN-SYSTEM.md` before UI work; record any new global pattern there in the same commit.
- Download buttons link to the release **asset**: `https://github.com/audiocontrol-org/acfx/releases/download/<tag>/<asset>`, never to the release page.
- Feedback link: `https://github.com/audiocontrol-org/acfx/issues/new?title=<URL-encoded "<Plugin name>: ">`.
- Never use "Dolby" in titles, taglines, URLs, alt text or share cards; say "A-type".
- Every page states the plugin is an experimental macOS build shared for feedback.
- No text baked into generated images; titles and taglines are HTML or code-rendered.
- An illustration is never presented as the plugin's UI (`heroImageKind: illustration` → alt text and caption describe it as an illustration).
- No fallbacks or placeholder data: a missing or invalid frontmatter field fails the build/script with a descriptive error.
- TypeScript strict; no `any`, no `as` casts, no `@ts-ignore`. New TypeScript imports use the `@/` alias (added in Task 1).
- Files stay under ~300–500 lines.
- No homepage entry. No audio/video demos.
- No Claude/AI attribution in commits or PRs. No git hooks. Commit and push after each task.
- Pages do not ship (no merge to `main`) until the user has picked the generated hero images (Task 2).

## Review Focus

1. **A release tag or asset name with a typo** → the button would 404 instead of downloading. Task 1 pins the exact URL format; Task 3 checks each entry's derived download URL resolves with an HTTP HEAD request in an integration test.
2. **A plugin name containing characters that need URL encoding** (spaces, "&", ":") → the feedback link must still open a correctly titled issue. Task 1 tests encoding with "Breathing Canyon" and a name containing "&".
3. **A share link unfurled by a social platform** → `og:image` must be an absolute URL to an existing 1200×630 PNG. Task 4 checks the built HTML; Task 6 checks the PNGs exist at that size.
4. **Narrow phone screens** (most social clicks) → the download button and status line must be visible without horizontal scrolling at 375 px. Task 4 verifies with a Playwright screenshot at 375×812.
5. **An entry whose hero image file is missing or misnamed** → build must fail naming the entry, not render a broken image. Covered by Astro's `image()` in Task 3 and by the OG loader's check in Task 6.

---

## File Map

| File | Responsibility |
|---|---|
| `src/sites/audiocontrol/lib/plugins.ts` (create) | Frontmatter facts schema (zod), `PluginFacts` type, URL derivation |
| `test/plugins/plugins.test.ts` (create) | Unit tests for the module above |
| `src/sites/audiocontrol/content.config.ts` (modify) | Register `plugins` collection |
| `src/sites/audiocontrol/content/plugins/<slug>/index.md` + images (create) | One entry per plugin |
| `test/plugins/entries.test.ts` (create) | Every entry's frontmatter validates against the schema |
| `test/integration/plugin-downloads.test.ts` (create) | Each derived download URL resolves |
| `src/sites/audiocontrol/pages/plugins/[slug].astro` (create) | Plugin page route |
| `src/sites/audiocontrol/components/plugins/*.astro` (create) | Page parts chosen in `frontend-design` |
| `src/sites/audiocontrol/pages/plugins/index.astro` (create) | Index |
| `src/sites/audiocontrol/components/Header.astro` (modify) | Plugins nav link |
| `scripts/og/plugin-pages.ts` (create) | Read plugin entries into OG page configs |
| `test/plugins/og-plugin-pages.test.ts` (create) | Tests for the loader |
| `scripts/generate-og-images.ts` (modify) | Use loader; accept absolute background paths |
| `src/sites/audiocontrol/pages/og-preview.astro`, `astro.audiocontrol.config.mjs` (modify) | Preview entries, sitemap dates |
| `src/sites/audiocontrol/DESIGN-SYSTEM.md` (modify) | New patterns |

---

### Task 1: Plugin facts module

**Files:**
- Modify: `tsconfig.json`, `vitest.config.ts`
- Create: `src/sites/audiocontrol/lib/plugins.ts`
- Test: `test/plugins/plugins.test.ts`

**Interfaces:**
- Produces:
  - `pluginFactsSchema` (zod object, from `astro/zod`) with: `name: string`, `tagline: string`, `description: string`, `status: 'experimental'`, `platform: 'macOS'`, `formats: ('AU'|'VST3'|'CLAP'|'Standalone')[]` (min 1), `release: { tag: string; asset: string; date: string /* YYYY-MM-DD */ }`, `heroImageKind: 'screenshot'|'illustration'`, `heroAlt: string`, `installDirs: { format: string; dir: string }[]` (min 1), `knownLimits?: string[]`, `order: number`. Image fields (`heroImage`, `shareImage`) are **not** in this schema; the collection adds them with `image()` and the OG loader reads them as relative paths.
  - `type PluginFacts = z.infer<typeof pluginFactsSchema>`
  - `downloadUrl(release: PluginFacts['release']): string`
  - `releasePageUrl(tag: string): string` → `https://github.com/audiocontrol-org/acfx/releases/tag/<tag>`
  - `feedbackUrl(name: string): string`
  - `ACFX_REPO_URL = 'https://github.com/audiocontrol-org/acfx'`

- [ ] **Step 1: Set up.** Run `npm install` (node_modules is absent in this worktree). Add `"compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } }` to `tsconfig.json` and the matching `resolve.alias` (`'@'` → `<repo>/src`) to `vitest.config.ts`. Run `npm test`; expected: the existing suite's result is unchanged from before the edit (record it).

- [ ] **Step 2: Write the failing tests** in `test/plugins/plugins.test.ts`, importing from `@/sites/audiocontrol/lib/plugins`:
  - `downloadUrl({ tag: 'a-type-encoder-2026-12-19', asset: 'acfx_plugin_a_type_encoder-macOS.zip', date: '2026-12-19' })` equals `https://github.com/audiocontrol-org/acfx/releases/download/a-type-encoder-2026-12-19/acfx_plugin_a_type_encoder-macOS.zip`
  - `releasePageUrl('acfx-plugins-readme-2026-08-27')` equals `https://github.com/audiocontrol-org/acfx/releases/tag/acfx-plugins-readme-2026-08-27`
  - `feedbackUrl('Breathing Canyon')` equals `https://github.com/audiocontrol-org/acfx/issues/new?title=Breathing%20Canyon%3A%20`
  - `feedbackUrl('Bits & Pieces')` contains `title=Bits%20%26%20Pieces%3A%20`
  - `pluginFactsSchema.safeParse(valid)` succeeds for a complete fixture object; removing `release.asset` fails with an issue whose path is `['release','asset']`; `formats: []` fails; `release.date: '2026/12/19'` fails.

- [ ] **Step 3: Run** `npx vitest run test/plugins/plugins.test.ts`. Expected: FAIL (module not found).

- [ ] **Step 4: Implement** `src/sites/audiocontrol/lib/plugins.ts`. Build URLs with `encodeURIComponent` per path segment / query value; `release.date` uses a `/^\d{4}-\d{2}-\d{2}$/` regex.

- [ ] **Step 5: Run** the test file. Expected: PASS. Run `npm test`; expected: no new failures.

- [ ] **Step 6: Commit and push.** `feat(plugins): plugin facts schema and URL derivation`

---

### Task 2: Hero images (user picks; gates shipping)

**Files:**
- Create: `src/sites/audiocontrol/content/plugins/a-type-encoder/hero.png`, `share.png`
- Create: `src/sites/audiocontrol/content/plugins/breathing-canyon/hero.png`, `src/sites/audiocontrol/content/plugins/reverse-reverb/hero.png`
- Scratch (not committed): `/private/tmp/claude-501/s/701260612870/scratchpad/plugin-heroes/`

**Interfaces:**
- Produces: the image files above, which Task 3 references as `./hero.png` / `./share.png`.

- [ ] **Step 1: Invoke `frontend-design`** to decide the hero and share-card framing (aspect ratios, crop of the A-Type screenshot, how the illustrations sit in the amber/warm-ink palette). Record the decisions as a short note for Task 4.

- [ ] **Step 2: A-Type Encoder.** Copy `/Users/orion/.claude/uploads/4560b230-47a8-4ad5-b111-13dd26034492/cf435c4a-image.png` (1860×1484). With sharp (a small tsx script in the scratchpad), make `hero.png`: drop the bottom status strip ("real-time: unmeasured on this machine") and the thin right-edge border. Make `share.png`: crop starting below the header bar (removes the "Preset" tooltip) at 1200:630. Expected: both files open, no tooltip or status strip visible in `share.png`.

- [ ] **Step 3: Generate options** for the two reverbs, background only (no `--title`, so no overlay):
  `tsx scripts/feature-image/cli.ts --prompt "<prompt>" --provider both --output <scratchpad>/plugin-heroes/<slug> --name <slug>`.
  Prompts (each ends with "no text, no words, no letters, no typography"): Breathing Canyon: a vast layered desert canyon at dusk, haze receding into depth, warm amber light; Reverse Reverb: underwater view looking up into a whirlpool, light spiralling down from the surface. Show the user the prompts first; generate after they confirm. Expected: at least two options per plugin on disk.

- [ ] **Step 4: Show the options to the user** (send the image files) and record their picks. Task 3 onward needs every hero image (`image()` is required), so execution pauses here until the picks are in; nothing commits a placeholder.

- [ ] **Step 5: Copy picks** to `content/plugins/<slug>/hero.png` (for the reverbs `shareImage` points at the same `hero.png`). Commit and push: `content(plugins): hero and share images`.

---

### Task 3: Plugins collection and entries

**Files:**
- Modify: `src/sites/audiocontrol/content.config.ts`
- Create: `src/sites/audiocontrol/content/plugins/{a-type-encoder,breathing-canyon,reverse-reverb}/index.md`
- Test: `test/plugins/entries.test.ts`, `test/integration/plugin-downloads.test.ts`

**Interfaces:**
- Consumes: `pluginFactsSchema`, `downloadUrl` (Task 1); image files (Task 2).
- Produces: collection `plugins`, `entry.id` = directory slug, `entry.data` = `PluginFacts & { heroImage: ImageMetadata; shareImage: ImageMetadata }`.

- [ ] **Step 1: Write the failing tests.**
  - `entries.test.ts`: for each of the three directories, parse the frontmatter of `index.md` with `yaml`, strip `heroImage`/`shareImage`, and assert `pluginFactsSchema.safeParse(...)` succeeds; assert `heroImage` and `shareImage` name files that exist beside it; assert no frontmatter value or body text matches `/dolby/i`.
  - `plugin-downloads.test.ts`: for each entry, `fetch(downloadUrl(release), { method: 'HEAD', redirect: 'follow' })` returns status 200.
- [ ] **Step 2: Run** both. Expected: FAIL (no entries).
- [ ] **Step 3: Register the collection.** In `content.config.ts`, add `plugins` with `glob({ pattern: '*/index.md', base: './src/sites/audiocontrol/content/plugins', generateId: ({ entry }) => entry.replace(/\/index\.md$/, '') })` and schema `({ image }) => pluginFactsSchema.extend({ heroImage: image(), shareImage: image() })`; export it in `collections`.
- [ ] **Step 4: Write the entries.** Use the `audiocontrol-voice` skill for `tagline`, `description` and body copy, drawing only on the GitHub release notes (`gh release view <tag> -R audiocontrol-org/acfx`) and the acfx README; no claims beyond them. Facts:

  | slug | name | order | release.tag | release.asset | date | formats | heroImageKind |
  |---|---|---|---|---|---|---|---|
  | a-type-encoder | A-Type Encoder | 1 | a-type-encoder-2026-12-19 | acfx_plugin_a_type_encoder-macOS.zip | 2026-12-19 | AU, VST3, CLAP | screenshot |
  | breathing-canyon | Breathing Canyon | 2 | acfx-plugins-readme-2026-08-27 | acfx_plugin_breathing_canyon-macOS.zip | 2026-08-27 | AU, VST3, Standalone | illustration |
  | reverse-reverb | Reverse Reverb | 3 | acfx-plugins-readme-2026-08-27 | acfx_plugin_reverse_reverb-macOS.zip | 2026-08-27 | AU, VST3, Standalone | illustration |

  `installDirs` and `knownLimits` come verbatim from each release's notes (A-Type: AU `~/Library/Audio/Plug-Ins/Components/`, VST3 `~/Library/Audio/Plug-Ins/VST3/`, CLAP `~/Library/Audio/Plug-Ins/CLAP/`; Standalone apps go in `/Applications` only if the release notes say so).
- [ ] **Step 5: Run** both tests and `npm run build:audiocontrol`. Expected: PASS; build succeeds. Temporarily delete one entry's `release.asset` and rebuild; expected: build fails naming the entry and field. Restore.
- [ ] **Step 6: Commit and push.** `content(plugins): plugins collection and entries`

---

### Task 4: Plugin page template

**Files:**
- Create: `src/sites/audiocontrol/pages/plugins/[slug].astro`, components under `src/sites/audiocontrol/components/plugins/` as `frontend-design` decides
- Modify: `src/sites/audiocontrol/DESIGN-SYSTEM.md`
- Test: `test/e2e/plugin-pages.spec.ts`

**Interfaces:**
- Consumes: `plugins` collection (Task 3); `downloadUrl`, `releasePageUrl`, `feedbackUrl`, `ACFX_REPO_URL` (Task 1); `Layout` props `title`, `description`, `image`.
- Produces: routes `/plugins/<slug>/`; `og:image` = `/images/og/plugins-<slug>.png` (files created in Task 6).

- [ ] **Step 1: Invoke `frontend-design`** (required) with the DESIGN-SYSTEM.md, the spec's page sketch and Task 2's framing note. Settle the hero, status line ("Experimental · macOS · universal, signed and notarized"), download button, formats, sections (What it does / Install / Known limits / Send feedback / Built on acfx) and how an illustration is labeled.
- [ ] **Step 2: Write the failing e2e test** `plugin-pages.spec.ts` (Playwright, against `npm run preview`) for each slug:
  - the download link's `href` equals `downloadUrl(release)` and carries the `download` attribute
  - a feedback link `href` equals `feedbackUrl(name)`; a link to `ACFX_REPO_URL` and a link to `releasePageUrl(release.tag)` exist
  - every `installDirs` folder and every `knownLimits` item appears in the page text
  - `meta[property="og:image"]` content equals `https://audiocontrol.org/images/og/plugins-<slug>.png`
  - the text "experimental" is visible above the fold at 1280×800
  - at 375×812 the download link is in the viewport without scrolling and `document.documentElement.scrollWidth <= 375`
  - for illustration entries, the hero `alt` does not claim to be a screenshot and a visible caption marks it as an illustration
- [ ] **Step 3: Run** `npx playwright test test/e2e/plugin-pages.spec.ts`. Expected: FAIL (404).
- [ ] **Step 4: Implement** `[slug].astro` with `getStaticPaths()` over `getCollection('plugins')` (pattern of `pages/blog/[slug].astro`), passing `title: "<name> — experimental plugin | audiocontrol.org"`, `description`, `image: "/images/og/plugins-<slug>.png"` to `Layout`. Render the body with `render(entry)`.
- [ ] **Step 5: Run** the e2e test (the og:image file assertion is Task 6's; here only the meta value is checked). Expected: PASS. Look at the 375 px and 1280 px screenshots.
- [ ] **Step 6: Record** the new patterns (plugin hero, download button, illustration caption) in DESIGN-SYSTEM.md §6.
- [ ] **Step 7: Commit and push.** `feat(plugins): plugin landing page template`

---

### Task 5: `/plugins/` index and nav link

**Files:**
- Create: `src/sites/audiocontrol/pages/plugins/index.astro`
- Modify: `src/sites/audiocontrol/components/Header.astro:47-50`, `src/sites/audiocontrol/DESIGN-SYSTEM.md`
- Test: extend `test/e2e/plugin-pages.spec.ts`

**Interfaces:**
- Consumes: `plugins` collection, sorted by `order`.
- Produces: `/plugins/` with `og:image` `/images/og/plugins.png`.

- [ ] **Step 1: Invoke `frontend-design`** (required) for the index layout, the card (extend `ProjectCard` backward-compatibly or add a sibling card) and the nav link placement.
- [ ] **Step 2: Write failing e2e cases:** `/plugins/` lists three cards in order A-Type Encoder, Breathing Canyon, Reverse Reverb, each linking to `/plugins/<slug>/`; the header on `/` has a "Plugins" link to `/plugins/`, also reachable from the mobile nav toggle at 375 px.
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Implement** the index and the nav link. If `ProjectCard` changes, the homepage and `/editors/` must render as before (compare screenshots before/after).
- [ ] **Step 5: Run.** Expected: PASS. Update DESIGN-SYSTEM.md (nav list; card decision).
- [ ] **Step 6: Commit and push.** `feat(plugins): plugins index and nav link`

---

### Task 6: Share images, preview and sitemap

**Files:**
- Create: `scripts/og/plugin-pages.ts`
- Modify: `scripts/generate-og-images.ts` (PageConfig + background path resolution), `src/sites/audiocontrol/pages/og-preview.astro`, `astro.audiocontrol.config.mjs`
- Test: `test/plugins/og-plugin-pages.test.ts`

**Interfaces:**
- Consumes: `pluginFactsSchema` (Task 1); entries and images (Tasks 2–3).
- Produces: `loadPluginOgPages(contentDir: string): PageConfig[]`. Returns one config per entry (`slug: 'plugins-<slug>'`, `title: name`, `subtitle: tagline`, `backgroundImage: <absolute path of shareImage>`) plus `{ slug: 'plugins', title: 'Plugins', subtitle: <fixed string chosen with frontend-design> }` with no background. `PageConfig.backgroundImage` becomes an absolute path; existing entries are converted with `join(rootDir, 'public', …)` at their definition.

- [ ] **Step 1: Write failing tests:** against the real `content/plugins` dir, `loadPluginOgPages` returns 4 configs with slugs `plugins`, `plugins-a-type-encoder`, `plugins-breathing-canyon`, `plugins-reverse-reverb`, each background path existing on disk. Against a temp dir fixture whose entry lacks `tagline`, it throws an error whose message names the entry directory and `tagline`. Against a fixture whose `shareImage` file is missing, it throws naming the file.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the loader (parse frontmatter with `yaml`, validate with `pluginFactsSchema`, resolve `shareImage` relative to the entry). Wire it into `generate-og-images.ts`. **Invoke `frontend-design`** (required) for the share-card layout of these images if it should differ from the existing card.
- [ ] **Step 4: Run** tests, then `npm run generate-og`. Expected: PASS; `src/sites/audiocontrol/public/images/og/plugins*.png` exist, each 1200×630 (check with sharp metadata in the test or a one-off check). Look at all four.
- [ ] **Step 5:** Add the four pages to `og-preview.astro` and to `lastModified` in `astro.audiocontrol.config.mjs` (plugin pages: their `release.date`; `/plugins/`: the latest). Build; confirm `dist/audiocontrol/sitemap-*.xml` lists all four.
- [ ] **Step 6: Commit and push.** `feat(plugins): plugin share images and sitemap`

---

### Task 7: Whole-branch verification

- [ ] **Step 1:** `npm test && npm run test:integration && npm run build:audiocontrol && npx playwright test test/e2e/plugin-pages.spec.ts`. Expected: all pass, with no regressions against Task 1 Step 1's baseline.
- [ ] **Step 2:** Run the preview and check each page by hand: click each download button and confirm a `.zip` download starts; open each feedback link.
- [ ] **Step 3:** Confirm Task 2 picks are in. Only then is the branch ready to ship; report to the user rather than merging.
