# GHOSTWIRE // PROTOCOL v3.0 — Apex Edition

**Free & Open-Source Cyberpunk Corporate-Espionage Stealth Thriller — Web & Native Android APK**

*Zero ads. Zero tracking. Zero third-party JS frameworks. 100% built in-house by [Mike Haddock (@Darkfibr3 / Blackfish Security)](https://x.com/Darkfibr3) & Gemini 4 Neon.*

[![Play Live](https://img.shields.io/badge/PLAY_LIVE-blackfish--defended.com-00f0ff?style=for-the-badge)](https://blackfish-defended.com/play/ghostwire/)
[![Download APK](https://img.shields.io/badge/ANDROID_APK-v3.0_(8_MB_·_FREE)-34f5a4?style=for-the-badge)](https://github.com/darkfibr/ghostwire-protocol/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/CODE_LICENSE-GPLv3-c66cff?style=for-the-badge)](./LICENSE)
[![Assets: CC BY-SA 4.0](https://img.shields.io/badge/ART_%26_OST-CC_BY--SA_4.0-ffc247?style=for-the-badge)](./LICENSE-ASSETS)

---

## Screenshots

| Live Op — Outside Crew DDoS & 3D Wireframe Globe | Clutch Hex-Ring ICE-Breaker | Native Android Portrait (120Hz OLED) |
|---|---|---|
| ![Live Op](screenshots/live_op.png) | ![ICE-Breaker](screenshots/ice_breaker.png) | ![Mobile S24](screenshots/mobile_s24.png) |

---

## Play or Install Free

- **Play Instantly in Any Browser:** https://blackfish-defended.com/play/ghostwire/
- **Download Signed Android APK (Android 9+ · 100% Offline-Playable · Zero Ads):**
  - GitHub Releases: https://github.com/darkfibr/ghostwire-protocol/releases/latest
  - Direct Mirror: https://blackfish-defended.com/play/ghostwire/downloads/GhostwireProtocol-v3.0.apk
  - SHA-256 (`v3.0`): `3555bce3826f2372638b94df6a4f73a0f8b849ff88f2a9a46a3f7a505f9e2c54`

```bash
sha256sum GhostwireProtocol-v3.0.apk
```

---

## Core Mechanics (v3.0 Apex Edition)

- **Outside Crew Auto-Teammates (Mid-Op Distractions):**
  - **`[F1] KRAKEN`** — 1.4 Tbps volumetric DDoS flood on `DMZ-EDGE` that pulls **all SOC Hunters** off the vaults for 9 seconds.
  - **`[F2] ZERO-MINT`** — External OSINT/recon wingman that remotely scans 2 blind nodes and cuts SIEM heat by 40% for 10 seconds.
  - **`[F3] PHANTOM-IX`** — BGP detour that drops SIEM by 28% or pushes Active Trace back +8.0s without burning a proxy relay.
- **Clutch Hex-Ring ICE-Breaker Mini-Game:** Tap **`[⚡] CRACK ICE`** mid-breach and land 3 rotating scanner locks (`SPACE` or touch) for an instant zero-noise breach.
- **Autonomous Agent Swarms:** Deploy `SIPHON`, `CHAFF`, `SCRUBBER`, and `OVERCLOCK` agents across compromised nodes within your RAM budget.
- **0-Day Payload Crafting Lab:** Equip specialized intrusion profiles (`CLEAN LOADER`, `WORM JUMP`, `SLEEPER ROOTKIT`, `MIRROR COUNTER-ICE`) before dropping in.
- **Specialist SOC Hunters:** Outmaneuver patrolling `WATCHER`, `SENTINEL`, and `TRACER` drones, deploy EMP Spikes, Ghost Clones, and 0-Day Injectors, and burn proxy relays under Active Trace.
- **Global Daily Black-Bag Challenge & Shareable Seeds:** Deterministic Mulberry32 daily fortress + custom share codes (`BF-XXXX-XXXX`) synced against a hardened PHP 8 + SQLite HMAC-verified leaderboard (plays 100% offline if unreachable).
- **Audio-Reactive Visuals & Original 3-Track YuE2 OST:** Three 2:45 darksynth suites (`ost_hub_noir`, `ost_stealth_infil`, `ost_active_trace`) decoded via pure WebAudio `AudioBufferSourceNode` + live `AnalyserNode` FFT driving the 16-bar LED spectrum and 3D wireframe globe.
- **25 Hand-Coded Mathematical SVG Vectors:** Zero external icon libraries — every corporate crest, node glyph, swarm drone, animated Crew hologram, and Blackfish Cyber-Orca emblem is authored directly in clean SVG geometry.

---

## Repository Layout

```text
ghostwire-protocol/
├── web/                  # Zero-dependency HTML5 Canvas2D + WebAudio + SVG web game
│   ├── index.html
│   ├── style.css
│   ├── engine.js         # 60fps simulation, Canvas2D renderer, ICE-Breaker, Crew AI
│   ├── missions.js       # 6-op Meridian campaign + Mulberry32 Daily/Endless generator
│   ├── audio.js          # WebAudio OST engine, live FFT AnalyserNode & procedural SFX
│   ├── vectors.js        # 25 hand-coded SVG vectors & animated hologram avatars
│   ├── splash.jpg        # Original in-house splash key art
│   ├── privacy.html      # Zero-tracking / zero-ads privacy notice
│   └── ost/              # 3 full-length 2:45 YuE2 darksynth MP3 tracks
├── android/              # Zero-Gradle native Android WebView shell (120Hz OLED + haptics)
│   ├── AndroidManifest.xml
│   ├── src/com/blackfish/ghostwire/MainActivity.java
│   ├── res/
│   └── build_apk.sh      # Reproducible aapt2 + javac + d8 + zipalign + apksigner script
├── backend/
│   └── api.php           # Hardened PHP 8 + SQLite HMAC-signed Daily Leaderboard API
├── screenshots/          # Retina gameplay captures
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
# Outputs android/GhostwireProtocol-v3.0.apk (auto-generates local-debug.jks unless KEYSTORE_PATH is set)
```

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
