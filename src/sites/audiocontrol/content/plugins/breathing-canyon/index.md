---
name: Breathing Canyon
tagline: A swept reverb with shimmer, a reverse mode and a breathing decay.
description: "An experimental reverb for macOS inspired by the H3000 swept reverb: a modulated 6-line tank, pitch-shifted shimmer, reverse mode and a 4-band EQ. AU, VST3 and Standalone. Free download."
status: experimental
release:
  tag: acfx-plugins-readme-2026-08-27
  date: "2026-08-27"
builds:
  - platform: macOS
    asset: acfx_plugin_breathing_canyon-macOS.zip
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
heroAlt: "Illustration: a deep red-rock canyon at dusk, cliffs in the foreground and hazy layers receding to the horizon."
order: 2
---

A reverb inspired by the H3000 "Swept Reverb." The core is a modulated six-line tank with per-line control of delay, rate, depth, pan and level. Use it on an aux send at 100% wet.

**Sweep.** Size, sweep rate and sweep depth move the room. Five algorithms set its character: Cathedral, Chamber, Swirl, Plate, Cascade.

**Breath.** A slow LFO swells the decay. Depth, rate and shape — sine, triangle, ramp, square or random.

**Shimmer.** Pitch-shifted feedback with its own LFO.

**Reverse.** Captures the input and plays it backward into the tank, with an adjustable window.

Around the tank: transient softening and ducking on the way in, a resonant low-pass with an LFO on the wet, and a four-band output EQ. Lots of controls are exposed for exploration. Each zip includes a README with the full parameter reference and MIDI CC map.
