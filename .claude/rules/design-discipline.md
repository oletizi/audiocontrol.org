# Design Discipline

This repo hosts three web properties with documented, load-bearing design discipline. Before any
UI, visual, or design work, follow the protocol — do not drift from settled choices silently.

## ALL UI/UX work goes through `frontend-design`: no exceptions

**Every piece of user-facing visual or interaction work MUST be produced via the
`frontend-design` plugin skill.** This covers pages, components, layouts, navigation, share/OG
image layouts, image cropping and framing, and every typography, color and spacing decision, on
all three sites.

- Invoke `frontend-design` **before** writing any markup, styles or layout code.
- No hand-rolled UI outside the skill, no ad-hoc styling, and no skipping it because a change looks
  "simple". Simple UI is exactly where unexamined defaults set in.
- Plans and delegation prompts for UI work name this as a required step, so sub-agents follow it
  too.
- The skill works *within* the per-site `DESIGN-SYSTEM.md` below; it does not override settled
  choices.

## Read before UI work

1. **Read the relevant per-site `DESIGN-SYSTEM.md`** before designing or implementing any UI:
   - audiocontrol → `src/sites/audiocontrol/DESIGN-SYSTEM.md`
   - editorialcontrol → `src/sites/editorialcontrol/DESIGN-SYSTEM.md`
   - stackcontrol → `src/sites/stackcontrol/DESIGN-SYSTEM.md`

   If a design choice is documented there, it is **settled** — don't re-propose it, don't offer it
   as an option in a mockup. To revisit it, update the doc; don't drift.

2. **Read the repo-root [`DESIGN-DECISIONS-PROTOCOL.md`](../../DESIGN-DECISIONS-PROTOCOL.md)** when
   picking or rejecting a direction, or when asking "was this already considered?" It governs the
   per-feature `explorations/{ACCEPTED,REJECTED}/` archive and the `brief.md` contract.

## Update with the work

- When a design decision has **global impact** — changes vocabulary, alters how a class of element
  looks/behaves, applies across multiple pages, or differs between desktop and mobile — update the
  relevant `DESIGN-SYSTEM.md` **in the same commit** as the implementation change. The update is
  part of the work, not a follow-up.
- When unsure whether a change is global: it is. Document it.
- File ACCEPTED / REJECTED archive entries per the protocol for decisions a future session would
  learn from (one direction beat alternatives, or a direction was retired).

## Multi-site nuance

A decision usually belongs to exactly one site's `DESIGN-SYSTEM.md`. Cross-site or shared concerns
(anything touching `src/shared` or a token/vocabulary more than one site consumes) must be called
out explicitly as shared so a reader of any site's doc can find it. The three sites share layout
bones but diverge by accent palette and display face: audiocontrol (amber), editorialcontrol
(chartreuse), stackcontrol (cyan).
