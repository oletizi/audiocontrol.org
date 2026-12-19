---
name: A-Type Encoder
tagline: A four-band A-type noise-reduction encoder, as a plugin.
description: "An experimental A-type four-band noise-reduction encoder for macOS. AU, VST3 and CLAP; universal, signed and notarized. Free download from the acfx project."
status: experimental
platform: macOS
formats: [AU, VST3, CLAP]
release:
  tag: a-type-encoder-2026-12-19
  asset: acfx_plugin_a_type_encoder-macOS.zip
  date: "2026-12-19"
heroImage: ./hero.png
shareImage: ./share.png
heroImageKind: screenshot
heroAlt: "The A-Type Encoder panel: input and output meters, a reference-level meter, an NR in-out button, four lit band buttons from below 80 Hz to above 9.6 kHz, and input, amount and output knobs."
installDirs:
  - format: AU
    dir: ~/Library/Audio/Plug-Ins/Components/
  - format: VST3
    dir: ~/Library/Audio/Plug-Ins/VST3/
  - format: CLAP
    dir: ~/Library/Audio/Plug-Ins/CLAP/
knownLimits:
  - "A CLAP host's own bypass is a hard switch and plays the input without Level match. Use the plugin's NR in-out instead."
  - "At extreme Input and Output settings, Level match can raise NR out above 0 dBFS. It only ever matches what NR in already plays at."
order: 1
---

An A-type noise-reduction encoder. Four bands — below 80 Hz, 80 Hz to 3 kHz, above 3 kHz, above 9.6 kHz — each compressing on its own. This build encodes only; there is no decoder yet.

**Level match.** On by default. With NR out, the dry signal is raised or lowered to the encoded signal's K-weighted short-term loudness, so switching NR in and out compares sound, not volume. The encoded sound is never changed. The readout shows the gain applied ("match +3.1 dB"), and "limit" beyond ±48 dB. Your DAW's own bypass is matched in AU and VST3.

**Band lamps.** A lit band button is on. The glow around its edge and its warming centre show how hard that band is compressing. A band at rest is steadily lit with no glow.

The panel carries NR in-out, the four band buttons, Input, Output, Amount and Reference, level and reference meters, and presets. An advanced drawer holds the detector and link controls, and shows the build ID so you can confirm which build your DAW has loaded.
