---
name: A-Type Encoder
tagline: A four-band A-type noise-reduction encoder, as a plugin.
description: "An experimental A-type four-band noise-reduction encoder for macOS. AU, VST3 and CLAP. Free download from the acfx project."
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

[A-Type noise reduction](https://en.wikipedia.org/wiki/Dolby_noise-reduction_system#Dolby_A) is a hardware encoding and decoding system originally intended to reduce the noise of magnetic tape recordings. It soon found itself (ab)used by studio engineers to add air and presence to vocals and other sources by using only the encoder part—which, among other effects, boosts high frequencies in a particularly pleasing, shimmery way.

Avant-garde radio storyteller [Joe Frank](https://www.youtube.com/@JoeFrankOfficial) used it to enhance the otherworldliness of his often dark, surreal audio experiments.

The A-Type encoder has been available as software emulation for a while, but I wasn’t able to find a free, open source implementation. So, I asked Claude to build one for me. I was curious to see if it could figure out how to model the circuit and reduce it to an implementation suitable for an audio plugin.

I was pleasantly surprised this morning that it actually sounds great. I don’t have an original unit to compare it to, but to my ears it stacks up remarkably well to the commercial offerings I’ve tried.

And, you can just use this version for free without any DRM or marketing nonsense.

My ultimate goal is to be able to switch over to Linux and 100% FOSS audio software over the next few years. This is but one brick in that road.
