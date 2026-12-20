---
name: Reverse Reverb
tagline: Captured, reversed reverb — the swell before the note.
description: "An experimental reverse-reverb plugin for macOS: block and granular reverse, pitch shifting, a modulated filter and swappable reverb tanks. AU, VST3 and Standalone. Free download."
status: experimental
release:
  tag: acfx-plugins-readme-2026-08-27
  date: "2026-08-27"
builds:
  - platform: macOS
    asset: acfx_plugin_reverse_reverb-macOS.zip
    formats: [AU, VST3, Standalone]
    installDirs:
      - format: AU
        dir: ~/Library/Audio/Plug-Ins/Components/
      - format: VST3
        dir: ~/Library/Audio/Plug-Ins/VST3/
      - format: Standalone
        dir: anywhere, e.g. /Applications — double-click to run without a DAW
heroImage: ./hero.png
shareImage: ./hero.png
heroImageKind: illustration
heroAlt: "Illustration: looking up through dark water into a whirlpool spiralling around a bright core."
knownLimits:
  - "Block mode is latent by design: it commits a phrase, then plays the swell, so latency equals the window length. Granular mode is near-real-time."
order: 3
---

Reverse reverb. The input is captured, reversed and fed into a reverb tank, so the tail swells up into the note instead of trailing after it. Feed it transient or rhythmic material to hear it.

The signal runs input → reverse → pitch → filter → reverb → chorus → output.

**Reverse.** Two engines. Block captures a whole window, 0.1 to 1 second, and plays it back as one gesture. Granular reverses continuously from overlapping grains, near-real-time and click-free; short windows stutter, long ones wash.

**Pitch.** Shift the reversed signal up to an octave either way, blend it against the unshifted reverse, and let a slow LFO drift it.

**Filter.** A resonant low-pass before the tank, with an LFO on cutoff and resonance.

**Reverb.** Swappable tanks, from bright room to diffuse plate to metallic spring, with decay and damping. A stereo chorus widens the wet signal, and a parametric EQ shapes the output.

It began as a firmware experiment on a NUCLEO-F446RE board. Each zip includes a README with the full parameter reference.
