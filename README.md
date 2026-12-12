# GHOSTWIRE // PROTOCOL v4.2 — Blackout Syndicate

**Free & Open-Source Cyberpunk Corporate-Espionage Stealth Thriller — Web & Native Android APK**

*Zero ads. Zero tracking. Zero third-party JS frameworks. 100% built in-house by [Mike Haddock (@Darkfibr3 / Blackfish Security)](https://x.com/Darkfibr3) & Gemini 4 Neon.*

[![Play Live](https://img.shields.io/badge/PLAY_LIVE-blackfish--defended.com-00f0ff?style=for-the-badge)](https://blackfish-defended.com/play/ghostwire/)
[![Download APK](https://img.shields.io/badge/ANDROID_APK-v4.2_(8_MB_·_FREE)-34f5a4?style=for-the-badge)](https://github.com/darkfibr/ghostwire-protocol/releases/latest)
[![Status: Active Dev](https://img.shields.io/badge/STATUS-ONGOING_PROJECT_·_PRs_WELCOME-ffb000?style=for-the-badge)](https://github.com/darkfibr/ghostwire-protocol/issues)
[![License: GPL v3](https://img.shields.io/badge/CODE_LICENSE-GPLv3-c66cff?style=for-the-badge)](./LICENSE)
[![Assets: CC BY-SA 4.0](https://img.shields.io/badge/ART_%26_OST-CC_BY--SA_4.0-ffc247?style=for-the-badge)](./LICENSE-ASSETS)

> **Ongoing Project — Contributions & Ideas Welcome!**  
> GHOSTWIRE // PROTOCOL is actively developed and evolving. Pull requests, bug reports, new campaign mission topologies, balance tweaks, tradecraft mechanics, and feature suggestions are all welcome — open an [Issue](https://github.com/darkfibr/ghostwire-protocol/issues) or submit a PR anytime!

---

## Screenshots

| Live Op — 12-Node Hex-PCB Topology & WARDEN AI | Hex-Lattice ICE-Breaker Mini-Game | Forced-Landscape Android Handheld + Flip-Dock Overlay |
|---|---|---|
| ![Live Op](screenshots/live_op.png) | ![ICE-Breaker](screenshots/ice_breaker.png) | ![Mobile S24](screenshots/mobile_s24.png) |

---

## Play or Install Free

- **Play Instantly in Any Browser:** https://blackfish-defended.com/play/ghostwire/
- **Download Signed Android APK (Android 9+ · Forced-Landscape Handheld Mode · 100% Offline-Playable · Zero Ads):**
  - GitHub Releases: https://github.com/darkfibr/ghostwire-protocol/releases/latest
  - Direct Mirror: https://blackfish-defended.com/play/ghostwire/downloads/GhostwireProtocol-v4.2.apk
  - SHA-256 (`v4.2`): `b85722ca0eb297066cd7fee1dcc4c997e823b388db8723751f9bb84da704f235`

```bash
sha256sum GhostwireProtocol-v4.2.apk
```

---

## Core Mechanics (`v4.2 — Blackout Syndicate`)

- **8-Act Story Campaign (`OP 00`–`OP 08`) + 9 Decrypted Dossiers:**
  - *Act I–V (Meridian Conspiracy)* through *Act VI–VIII (Blackout Syndicate)*: `OP 06 // SUBSEA PHANTOM`, `OP 07 // DEAD MAN'S SWITCH`, and the 12-node Triple-Core finale `OP 08 // OPERATION GHOSTWIRE` (unlocking the 5th OLED deck theme: **Phosphor Matrix**).
  - Personal Best clear splits & Ghost medals tracked per op, plus 1-tap `↻ RUN AGAIN` debrief replay and Tactical Pause `[P]`.
- **4 Outside Crew Auto-Teammates (Mid-Op Support):**
  - **`[F1] KRAKEN`** — 1.4 Tbps volumetric DDoS flood on `DMZ-EDGE` pulling **all SOC Hunters** off the vaults for 9 seconds.
  - **`[F2] ZERO-MINT`** — External wingman remotely scanning 2 blind nodes and dampening SIEM heat `-40%` for 10 seconds.
  - **`[F3] PHANTOM-IX`** — Emergency BGP detour dropping SIEM `-28%` or stalling Active Trace `+8.0s` without burning a relay.
  - **`[F4] NYX`** — Signal Jammer slamming active Breaches/Recons `+65%` & stunning the nearest Hunter `4s` (or slowing all Hunters `-55%` for `8s`).
- **SIEM Collector Hubs & Specialist SOC Hunters (`WATCHER`, `SENTINEL`, `TRACER`, `WARDEN`):**
  - Breach **`SIEM_HUB`** nodes to immediately dump `-35%` SIEM and permanently cut telemetry generation by `-20%`.
  - Outmaneuver **`WARDEN`** hunters that actively stalk your hottest-log node with live crimson thermal target-lock brackets.
- **Clutch Hex-Ring ICE-Breaker + 6× 0-Day Payload Lab Mods + 4 Tactical Consumables:**
  - Tap **`[⚡] CRACK ICE`** mid-breach (tap right on the ring or hit `SPACE`) for a 3-hit instant stealth compromise.
  - Equip signature mods (`CLEAN LOADER`, `WORM JUMP`, `SLEEPER ROOTKIT`, `MIRROR COUNTER-ICE`, `PHANTOM PIVOT`, `DARKNET SIPHON v3`), 8 global bounce relays, 6 hardware upgrades (including `CREW UPLINK RELAY`), and 4 consumables (`EMP SPIKE`, `GHOST CLONE`, `0-DAY INJECT`, and grid-wide `[G] BLACKOUT SCRUB`).
- **Zero-Cook Hex-PCB Graphics Engine (`0` `shadowBlur` Passes):**
  - Pre-baked OLED hex-honeycomb & PCB trace backdrop, depth-shaded 3D wireframe globe with orbital beacons, cached radial bloom sprites, dual-pass neon plasma beams, comet-tailed exfil shards, and a live **`GPU: COOL` (60 FPS) / `GPU: MAX` (120Hz)** thermal pacer.
- **Forced-Landscape Android Handheld UI:**
  - Native APK locks cleanly into `sensorLandscape` with display-cutout edge-to-edge support, full-width widescreen map, single-row bottom command strip, floating auto-fade comms toast, and a smart flip-dock node action overlay (docks left or right automatically so it never covers your tapped node!).
- **Global Daily Black-Bag Challenge & Shareable Seeds:**
  - Deterministic Mulberry32 daily fortress (`OP 01`–`OP 08` + Daily Seed) synced against a hardened PHP 8 + SQLite HMAC-verified leaderboard (100% offline-playable).
- **Audio-Reactive Visuals & Original 3-Track YuE2 OST:**
  - Three 2:45 darksynth suites (`ost_hub_noir`, `ost_stealth_infil`, `ost_active_trace`) decoded via pure WebAudio `AudioBufferSourceNode` + zero-alloc `AnalyserNode` FFT and mobile `visibilitychange` suspend/resume.

---

## Repository Layout

```text
ghostwire-protocol/
├── web/                  # Zero-dependency HTML5 Canvas2D + WebAudio + SVG web game
│   ├── index.html
│   ├── style.css
│   ├── engine.js         # Zero-blur Hex-PCB renderer, thermal pacer, AI, Crew, ICE-Breaker
│   ├── missions.js       # 9-op Meridian/Blackout campaign + Mulberry32 Daily/Endless generator
│   ├── audio.js          # WebAudio OST engine, zero-alloc FFT & procedural SFX
│   ├── vectors.js        # 30+ hand-coded SVG vectors & animated hologram avatars
│   ├── splash.jpg        # Original in-house splash key art
│   ├── privacy.html      # Zero-tracking / zero-ads privacy notice
│   └── ost/              # 3 full-length 2:45 YuE2 darksynth MP3 tracks
├── android/              # Zero-Gradle native Android shell (sensorLandscape, 120Hz OLED, haptics)
│   ├── AndroidManifest.xml
│   ├── src/com/blackfish/ghostwire/MainActivity.java
│   ├── res/
│   └── build_apk.sh      # Reproducible aapt2 + javac + d8 + zipalign + apksigner script
├── backend/
│   └── api.php           # Hardened PHP 8 + SQLite HMAC-signed Daily Leaderboard API (op01–op08)
├── screenshots/          # Retina desktop & S24 Ultra gameplay captures
├── LICENSE               # GNU General Public License v3.0 (code)
├── LICENSE-ASSETS        # CC BY-SA 4.0 (art, vectors, OST)
└── NOTICE                # Required attribution & credit notice
```

---

## Run Locally

### Web (Zero Build Step)
```bash
cd web
python3 -m http.server 8080
# Open http://localhost:8080
```

### Build the Signed Android APK (Zero Gradle — ~3 Seconds)
Requires Android SDK `build-tools` (36.0.0+), `platforms/android-36`, JDK 17+, and Python 3:
```bash
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
./android/build_apk.sh
# Outputs android/GhostwireProtocol-v4.2.apk (auto-generates local-debug.jks unless KEYSTORE_PATH is set)
```

---

## Contributing

This is an active ongoing project — **PRs, issues, and suggestions are very welcome!**
- Have an idea for a new corporate network topology, outside crew specialist, counter-ICE mechanic, or mobile QoL improvement? Open an issue or fork and send a PR.
- Keep zero external runtime JS dependencies (vanilla HTML5 Canvas2D / WebAudio / SVG) and zero ads/trackers.

---

## Privacy & Permissions

- **Zero ads, zero trackers, zero telemetry SDKs.**
- Android permissions: `VIBRATE` (native haptic waveforms) and `INTERNET` (optional Daily Challenge & Leaderboard sync). The entire game + OST runs 100% offline.

---

## License & Attribution

- **Source Code (`web/`, `android/`, `backend/`):** Licensed under the **[GNU General Public License v3.0 (GPL-3.0)](./LICENSE)**.
- **Original Artwork, SVG Designs & Soundtrack (`splash.jpg`, `vectors.js` art, `ost/*.mp3`):** Licensed under **[CC BY-SA 4.0](./LICENSE-ASSETS)**.

**Why GPLv3 + CC BY-SA 4.0?**  
GHOSTWIRE // PROTOCOL is completely free and open-source to play, learn from, mod, and fork — **and copyleft protects it from being silently ripped off, wrapped in ads, or closed-sourced without credit.** If you fork or redistribute this project:
1. Keep [`NOTICE`](./NOTICE) and visible attribution to **Mike Haddock (@Darkfibr3 / Blackfish Security) & Gemini 4 Neon**.
2. Release your code modifications under **GPL-3.0** and asset derivatives under **CC BY-SA 4.0**.

— *Built by Mike Haddock (Blackfish Security) & Gemini 4 Neon*
