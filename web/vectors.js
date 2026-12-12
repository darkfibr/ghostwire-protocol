// GHOSTWIRE // PROTOCOL v4.0 — Pure Hand-Crafted Mathematical SVG Vector Library
// Zero external icon packs. Every crest, tactical icon, swarm drone, world projection,
// holographic Crew avatar, and Blackfish Cyber-Orca Apex Hunter is authored in clean SVG geometry.

window.GHOST_VECTORS = {
  // ── 1. Brand Crest (Ghostwire Hex-Slash Emblem) ────────────────────────────
  brandCrest: `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gwCyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00f0ff"/>
          <stop offset="55%" stop-color="#00ff9d"/>
          <stop offset="100%" stop-color="#b84dff"/>
        </linearGradient>
        <filter id="gwGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.6" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polygon points="60,6 108,33 108,87 60,114 12,87 12,33" fill="#060c18" stroke="url(#gwCyan)" stroke-width="3.2" filter="url(#gwGlow)"/>
      <polygon points="60,15 99,37.5 99,82.5 60,105 21,82.5 21,37.5" fill="none" stroke="rgba(0,240,255,0.28)" stroke-width="1.2" stroke-dasharray="6 4"/>
      <path d="M40 86 L58 34 M62 86 L80 34" stroke="url(#gwCyan)" stroke-width="7.5" stroke-linecap="round" filter="url(#gwGlow)"/>
      <circle cx="86" cy="36" r="5.5" fill="#ff2a55" filter="url(#gwGlow)"/>
      <path d="M24 60 L34 60 M86 60 L96 60" stroke="#00f0ff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    </svg>`,

  // ── 2. Corporate Target Crests (6 Bespoke Emblems) ─────────────────────────
  corps: {
    op00: {
      name: "VEX SANDBOX RANGE",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="#0a1220" stroke="#ffb000" stroke-width="2.5"/>
        <path d="M26 30 L38 48 L50 38 L62 48 L74 30 L70 64 L50 80 L30 64 Z" fill="rgba(255,176,0,0.14)" stroke="#ffb000" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="36,52 46,56 39,60" fill="#00f0ff"/>
        <polygon points="64,52 54,56 61,60" fill="#00f0ff"/>
        <path d="M44 68 L50 72 L56 68" fill="none" stroke="#ffb000" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    },
    op01: {
      name: "HELIOS BIO-LOGISTICS",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="42" fill="#07121e" stroke="#00ff9d" stroke-width="2.2" stroke-dasharray="10 4"/>
        <polygon points="50,14 81,32 81,68 50,86 19,68 19,32" fill="rgba(0,255,157,0.08)" stroke="#00f0ff" stroke-width="2.2"/>
        <path d="M36 28 C36 42, 64 42, 64 50 C64 58, 36 58, 36 72" fill="none" stroke="#00ff9d" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M64 28 C64 42, 36 42, 36 50 C36 58, 64 58, 64 72" fill="none" stroke="#00f0ff" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="40" y1="35" x2="60" y2="35" stroke="#dceef8" stroke-width="1.6"/>
        <line x1="40" y1="65" x2="60" y2="65" stroke="#dceef8" stroke-width="1.6"/>
      </svg>`,
    },
    op02: {
      name: "VALKYRIE FINTECH",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="10" width="80" height="80" rx="12" fill="#0c101b" stroke="#ffb000" stroke-width="2"/>
        <path d="M18 34 L42 46 L24 54 L44 58 L28 68" fill="none" stroke="#ffb000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M82 34 L58 46 L76 54 L56 58 L72 68" fill="none" stroke="#ffb000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="50,20 64,50 50,80 36,50" fill="rgba(255,176,0,0.16)" stroke="#fff" stroke-width="2.2"/>
        <line x1="50" y1="26" x2="50" y2="74" stroke="#ffb000" stroke-width="1.6"/>
      </svg>`,
    },
    op03: {
      name: "AEGIS DEFENSE CLOUD",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 8 L86 22 L82 58 C80 74 66 86 50 93 C34 86 20 74 18 58 L14 22 Z" fill="#091120" stroke="#00f0ff" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M50 18 L75 28 L72 55 C70 67 60 76 50 81 C40 76 30 67 28 55 L25 28 Z" fill="rgba(0,240,255,0.1)" stroke="rgba(255,42,85,0.8)" stroke-width="1.6"/>
        <circle cx="50" cy="49" r="13" fill="none" stroke="#ff2a55" stroke-width="2"/>
        <path d="M50 31 L50 67 M32 49 L68 49" stroke="#ff2a55" stroke-width="1.8"/>
        <circle cx="50" cy="49" r="3.5" fill="#00f0ff"/>
      </svg>`,
    },
    op04: {
      name: "KESTREL ORBITAL",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="54" rx="42" ry="16" transform="rotate(-24 50 54)" fill="none" stroke="#b84dff" stroke-width="2.2" stroke-dasharray="6 4"/>
        <circle cx="50" cy="54" r="18" fill="#0a0e1d" stroke="#00f0ff" stroke-width="2.4"/>
        <rect x="14" y="28" width="22" height="10" rx="2" transform="rotate(-24 25 33)" fill="rgba(0,240,255,0.22)" stroke="#00f0ff" stroke-width="1.8"/>
        <rect x="64" y="64" width="22" height="10" rx="2" transform="rotate(-24 75 69)" fill="rgba(0,240,255,0.22)" stroke="#00f0ff" stroke-width="1.8"/>
        <path d="M44 42 L58 26 L68 32" fill="none" stroke="#ffb000" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="68" cy="32" r="3.5" fill="#ffb000"/>
      </svg>`,
    },
    op05: {
      name: "MERIDIAN SOVEREIGN CORE",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,8 92,84 8,84" fill="#0c0812" stroke="#ff2a55" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="50,24 77,74 23,74" fill="rgba(255,42,85,0.12)" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"/>
        <path d="M30 58 Q50 40 70 58 Q50 74 30 58 Z" fill="#05080f" stroke="#ff2a55" stroke-width="2.2"/>
        <circle cx="50" cy="58" r="6.5" fill="#ff2a55"/>
        <circle cx="50" cy="58" r="2.5" fill="#ffffff"/>
        <line x1="14" y1="36" x2="86" y2="36" stroke="#00f0ff" stroke-width="1.4" stroke-dasharray="4 4"/>
      </svg>`,
    },
    op06: {
      name: "ATLAS TRANS-OCEANIC",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="42" fill="#05111d" stroke="#00f0ff" stroke-width="2.4"/>
        <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(0,240,255,0.35)" stroke-width="1.4" stroke-dasharray="5 5"/>
        <path d="M50 18 L50 82 M28 32 L50 48 L72 32 M28 32 L28 52 M72 32 L72 52" fill="none" stroke="#00f0ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="50,12 56,22 44,22" fill="#00ff9d"/>
        <path d="M18 66 Q34 58 50 66 T82 66" fill="none" stroke="#00ff9d" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M22 76 Q36 69 50 76 T78 76" fill="none" stroke="#b84dff" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    },
    op07: {
      name: "AEGIS BLACKSITE // ZERO",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,6 88,24 88,76 50,94 12,76 12,24" fill="#0d0914" stroke="#ffb000" stroke-width="2.6"/>
        <polygon points="50,20 74,32 74,68 50,80 26,68 26,32" fill="rgba(255,176,0,0.10)" stroke="#ff2a55" stroke-width="2.2"/>
        <circle cx="50" cy="50" r="14" fill="#05080f" stroke="#00f0ff" stroke-width="2.2"/>
        <path d="M50 30 L50 38 M50 62 L50 70 M30 50 L38 50 M62 50 L70 50" stroke="#ffb000" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="4.5" fill="#ff2a55"/>
      </svg>`,
    },
    op08: {
      name: "THE ARCHITECT // SOVEREIGN MESH",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,6 92,30 92,70 50,94 8,70 8,30" fill="#060c14" stroke="#00ff9d" stroke-width="2.6"/>
        <path d="M22 36 L38 22 L50 36 L62 22 L78 36 L68 68 L50 82 L32 68 Z" fill="rgba(0,255,157,0.10)" stroke="#00f0ff" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="50" y1="14" x2="50" y2="86" stroke="#ff2a55" stroke-width="1.6" stroke-dasharray="4 3"/>
        <line x1="18" y1="52" x2="82" y2="52" stroke="#ffb000" stroke-width="1.6" stroke-dasharray="4 3"/>
        <polygon points="50,40 60,52 50,64 40,52" fill="#00ff9d" stroke="#ffffff" stroke-width="1.4"/>
      </svg>`,
    },
    endless: {
      name: "GENESIS PROCEDURAL",
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="#0b0818" stroke="#b84dff" stroke-width="2.4"/>
        <path d="M28 50 C28 34, 46 34, 50 50 C54 66, 72 66, 72 50 C72 34, 54 34, 50 50 C46 66, 28 66, 28 50 Z" fill="none" stroke="#00f0ff" stroke-width="3.4"/>
        <circle cx="28" cy="50" r="4" fill="#00ff9d"/>
        <circle cx="72" cy="50" r="4" fill="#ff2a55"/>
      </svg>`,
    },
  },

  // ── 3. Tactical Node Vector Icons (rendered sharp inside Canvas2D nodes) ───
  nodes: {
    DMZ: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 46 L12 18 L52 18 L52 46" fill="none" stroke="${col}" stroke-width="3.6" stroke-linejoin="round"/>
      <line x1="22" y1="18" x2="22" y2="46" stroke="${col}" stroke-width="2.6"/>
      <line x1="42" y1="18" x2="42" y2="46" stroke="${col}" stroke-width="2.6"/>
      <line x1="12" y1="32" x2="52" y2="32" stroke="${col}" stroke-width="2.6"/>
      <circle cx="32" cy="32" r="4.5" fill="${col}"/>
    </svg>`,

    PROXY: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 22 L32 14 L52 22 L32 30 Z" fill="none" stroke="${col}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M12 34 L32 42 L52 34" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12 45 L32 53 L52 45" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    JUMP: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="44" height="36" rx="5" fill="none" stroke="${col}" stroke-width="3.4"/>
      <path d="M19 27 L27 33 L19 39" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="31" y1="39" x2="44" y2="39" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`,

    DB: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="18" rx="18" ry="7" fill="none" stroke="${col}" stroke-width="3.2"/>
      <path d="M14 18 L14 46 C14 50 22 53 32 53 C42 53 50 50 50 46 L50 18" fill="none" stroke="${col}" stroke-width="3.2"/>
      <path d="M14 32 C14 36 22 39 32 39 C42 39 50 36 50 32" fill="none" stroke="${col}" stroke-width="2.6"/>
    </svg>`,

    IAM: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="32" r="10" fill="none" stroke="${col}" stroke-width="3.6"/>
      <circle cx="24" cy="32" r="3" fill="${col}"/>
      <path d="M34 32 L54 32 L54 40 M46 32 L46 38" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    GATE: (col = "#ffb000") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="32" r="10" fill="none" stroke="${col}" stroke-width="3.6"/>
      <circle cx="24" cy="32" r="3" fill="${col}"/>
      <path d="M34 32 L54 32 L54 41 M45 32 L45 39" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    LOCKED: (col = "#ffb000") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 30 L21 22 C21 15 26 11 32 11 C38 11 43 15 43 22 L43 30" fill="none" stroke="${col}" stroke-width="3.8" stroke-linecap="round"/>
      <rect x="15" y="30" width="34" height="23" rx="4" fill="rgba(255,176,0,0.16)" stroke="${col}" stroke-width="3.4"/>
      <circle cx="32" cy="40" r="3.5" fill="${col}"/>
      <line x1="32" y1="43" x2="32" y2="48" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    // Bespoke Neon Cyber-Canary inside a Crimson Laser Cage!
    CANARY: (col = "#ff2a55") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 50 L14 24 C14 14 22 10 32 10 C42 10 50 14 50 24 L50 50 Z" fill="rgba(255,42,85,0.12)" stroke="${col}" stroke-width="2.6"/>
      <line x1="23" y1="12" x2="23" y2="50" stroke="${col}" stroke-width="1.5" opacity="0.55"/>
      <line x1="41" y1="12" x2="41" y2="50" stroke="${col}" stroke-width="1.5" opacity="0.55"/>
      <path d="M22 39 C24 30 31 27 37 29 C40 24 46 25 45 30 L49 32 L44 34 C42 40 35 44 26 43 L20 46 Z" fill="#ffb000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="41" cy="29" r="1.6" fill="#05080f"/>
    </svg>`,

    CORE: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,8 52,20 52,44 32,56 12,44 12,20" fill="rgba(0,240,255,0.12)" stroke="${col}" stroke-width="3.2"/>
      <circle cx="32" cy="32" r="10" fill="none" stroke="${col}" stroke-width="3"/>
      <circle cx="32" cy="32" r="4" fill="${col}"/>
      <path d="M32 14 L32 20 M32 44 L32 50 M16 32 L21 32 M43 32 L48 32" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    // Live SIEM Telemetry Hub (breach to purge global SIEM -35% & dampen -20%!)
    SIEM_HUB: (col = "#00f0ff") => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="20" fill="rgba(0,240,255,0.10)" stroke="${col}" stroke-width="2.8" stroke-dasharray="7 4"/>
      <path d="M14 32 Q32 14 50 32 Q32 50 14 32 Z" fill="none" stroke="${col}" stroke-width="3"/>
      <circle cx="32" cy="32" r="6" fill="${col}"/>
      <line x1="32" y1="10" x2="32" y2="17" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="32" y1="47" x2="32" y2="54" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  },

  // ── 4. Autonomous Swarm Micro-Agent Vector Icons ───────────────────────────
  agents: {
    siphon: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <polygon points="24,4 42,24 24,44 6,24" fill="#170a26" stroke="#b84dff" stroke-width="3"/>
      <path d="M24 13 L24 33 M17 26 L24 34 L31 26" fill="none" stroke="#e9c8ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    chaff: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="18" fill="#1d1406" stroke="#ffb000" stroke-width="2.8" stroke-dasharray="6 4"/>
      <path d="M24 10 L27 21 L38 24 L27 27 L24 38 L21 27 L10 24 L21 21 Z" fill="#ffb000"/>
    </svg>`,
    scrubber: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="18" fill="#061a14" stroke="#00ff9d" stroke-width="2.8"/>
      <path d="M13 20 Q24 12 35 20" fill="none" stroke="#00ff9d" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M13 28 Q24 20 35 28" fill="none" stroke="#00ff9d" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
      <path d="M16 35 Q24 29 32 35" fill="none" stroke="#b7ffdf" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
    </svg>`,
    overclock: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#061822" stroke="#00f0ff" stroke-width="2.8"/>
      <polygon points="27,10 15,26 24,26 21,38 33,22 24,22" fill="#00f0ff"/>
    </svg>`,
  },

  // ── 5. Minimalist Vector World Map Silhouette (for Bounce Chain header) ────
  worldMap: `<svg viewBox="0 0 1000 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <g fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.22)" stroke-width="1.2">
      <!-- North & Central America -->
      <path d="M75,26 L140,18 L195,28 L225,46 L210,72 L182,82 L166,96 L154,84 L132,76 L108,58 Z"/>
      <!-- South America -->
      <path d="M210,94 L256,96 L278,118 L254,138 L230,136 L216,112 Z"/>
      <!-- Greenland / Iceland -->
      <path d="M292,12 L338,10 L348,28 L316,34 Z"/>
      <path d="M368,26 L388,24 L392,34 L372,36 Z"/>
      <!-- Europe -->
      <path d="M412,28 L468,18 L520,24 L538,44 L510,58 L466,58 L434,50 L414,44 Z"/>
      <!-- Africa -->
      <path d="M428,64 L496,62 L536,80 L526,124 L488,136 L454,114 L436,88 Z"/>
      <!-- Asia -->
      <path d="M538,20 L664,16 L788,26 L844,44 L824,70 L772,84 L710,88 L658,76 L614,82 L564,66 L540,48 Z"/>
      <!-- Japan / SE Asia -->
      <path d="M852,44 L868,38 L874,56 L856,64 Z"/>
      <path d="M760,96 L810,94 L832,108 L786,112 Z"/>
      <!-- Australia -->
      <path d="M808,116 L882,112 L904,134 L848,138 L814,132 Z"/>
    </g>
    <g stroke="rgba(0,240,255,0.08)" stroke-width="0.8" stroke-dasharray="4 6">
      <line x1="0" y1="35" x2="1000" y2="35"/>
      <line x1="0" y1="70" x2="1000" y2="70"/>
      <line x1="0" y1="105" x2="1000" y2="105"/>
    </g>
  </svg>`,

  // ── 6. BLACKFISH // APEX THREAT HUNTER (Aggressive Cyber-Orca Intercept Motif) ──
  apexHunter: `<svg viewBox="0 0 460 260" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bfBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#04070e"/>
      <stop offset="55%" stop-color="#07101f"/>
      <stop offset="100%" stop-color="#130512"/>
    </linearGradient>
    <linearGradient id="orcaArmor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#16273d"/>
      <stop offset="50%" stop-color="#0a1322"/>
      <stop offset="100%" stop-color="#050912"/>
    </linearGradient>
    <linearGradient id="cyanBlade" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#008fb8"/>
      <stop offset="55%" stop-color="#00f0ff"/>
      <stop offset="100%" stop-color="#00ff9d"/>
    </linearGradient>
    <filter id="bfGlow" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="3.0" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="redGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Deep OLED backdrop & tactical grid -->
  <rect width="460" height="260" rx="8" fill="url(#bfBg)"/>
  <g stroke="rgba(0,240,255,0.06)" stroke-width="1">
    <line x1="0" y1="52" x2="460" y2="52"/><line x1="0" y1="104" x2="460" y2="104"/>
    <line x1="0" y1="156" x2="460" y2="156"/><line x1="0" y1="208" x2="460" y2="208"/>
    <line x1="92" y1="0" x2="92" y2="260"/><line x1="184" y1="0" x2="184" y2="260"/>
    <line x1="276" y1="0" x2="276" y2="260"/><line x1="368" y1="0" x2="368" y2="260"/>
  </g>

  <!-- Sonar Radar Crosshair locked onto C2 Beacon (344, 124) -->
  <g fill="none">
    <circle cx="344" cy="124" r="92" stroke="rgba(255,42,85,0.14)" stroke-width="1" stroke-dasharray="6 6"/>
    <circle cx="344" cy="124" r="62" stroke="rgba(255,42,85,0.30)" stroke-width="1.4" stroke-dasharray="14 6"/>
    <circle cx="344" cy="124" r="38" stroke="rgba(255,42,85,0.72)" stroke-width="1.8"/>
    <path d="M344 74 L344 92 M344 156 L344 174 M294 124 L312 124 M376 124 L394 124" stroke="#ff2a55" stroke-width="1.8" opacity="0.88"/>
  </g>

  <!-- Shattered Crimson C2 Beacon Prism -->
  <g filter="url(#redGlow)">
    <polygon points="344,90 370,118 348,126 332,108" fill="rgba(255,42,85,0.30)" stroke="#ff2a55" stroke-width="2.2"/>
    <polygon points="372,124 358,154 338,132 352,126" fill="rgba(255,140,0,0.26)" stroke="#ff2a55" stroke-width="2"/>
    <polygon points="328,114 340,132 320,148 314,124" fill="rgba(255,42,85,0.22)" stroke="#ffb000" stroke-width="1.8"/>
    <polygon points="380,100 396,90 389,106" fill="#ff2a55"/>
    <polygon points="382,142 402,150 385,155" fill="#ffb000"/>
    <polygon points="354,76 363,62 366,80" fill="#ff2a55"/>
    <line x1="370" y1="112" x2="424" y2="88" stroke="#ff2a55" stroke-width="1.6" stroke-dasharray="6 4"/>
    <line x1="372" y1="134" x2="428" y2="152" stroke="#ffb000" stroke-width="1.4" stroke-dasharray="5 5"/>
  </g>
  <circle cx="344" cy="124" r="7" fill="#ffffff" filter="url(#redGlow)"/>
  <circle cx="344" cy="124" r="12" fill="none" stroke="#ff2a55" stroke-width="2"/>

  <!-- High-Velocity Cyan Packet Wake -->
  <g fill="none" stroke="url(#cyanBlade)" stroke-linecap="round" opacity="0.65">
    <path d="M24 206 C76 190, 128 164, 174 146" stroke-width="1.8" stroke-dasharray="16 8"/>
    <path d="M48 158 C94 128, 134 98, 180 86" stroke-width="1.4" stroke-dasharray="8 8" opacity="0.5"/>
  </g>

  <!-- AGGRESSIVE CYBER-ORCA (BLACKFISH APEX THREAT HUNTER) -->
  <g>
    <!-- Tall Swept Orca Dorsal Blade -->
    <path d="M150,114 C166,78 176,52 184,38 C196,42 204,64 198,98 Z"
          fill="#07101d" stroke="#00f0ff" stroke-width="2.4" stroke-linejoin="round" filter="url(#bfGlow)"/>
    <path d="M182,52 L173,104" stroke="#00ff9d" stroke-width="1.6" opacity="0.85"/>

    <!-- Powerful Crescent Tail Flukes -->
    <path d="M90,166 C66,154 44,142 32,136 C46,154 58,168 62,176 C48,188 34,202 26,214 C48,204 74,192 98,182 Z"
          fill="#081222" stroke="#00f0ff" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="56,158 76,174 52,192 66,174" fill="rgba(0,240,255,0.22)"/>

    <!-- Sleek Armored Orca Body with Rounded Predatory Melon & Open Jaws -->
    <path d="M84,170 C110,140 142,112 184,98 C222,86 266,84 294,96 C308,102 316,110 314,118
             L264,122 L254,130 L302,144 C294,154 274,158 248,160
             C206,164 152,174 92,184 Z"
          fill="url(#orcaArmor)" stroke="url(#cyanBlade)" stroke-width="2.6" stroke-linejoin="round" filter="url(#bfGlow)"/>

    <!-- Iconic Orca White Ventral Belly & Sweeping Flank Blaze -->
    <path d="M118,176 C154,162 186,144 218,144 C202,154 194,156 226,152 C254,148 278,144 294,146
             C284,154 264,156 244,158 C196,162 152,172 118,176 Z"
          fill="rgba(232,244,252,0.92)" stroke="#00f0ff" stroke-width="1.1"/>

    <!-- Subtle Cyber Saddle Patch behind Dorsal -->
    <path d="M142,126 C158,116 176,112 192,114 C178,122 162,128 142,126 Z"
          fill="rgba(184,77,255,0.38)" stroke="#b84dff" stroke-width="1.1"/>

    <!-- Iconic Swept White Orca Eye Patch + Burning Crimson Predator Optic -->
    <path d="M226,104 C242,96 264,95 276,102 C266,110 244,112 226,104 Z" fill="#f0f9ff"/>
    <polygon points="248,101 264,100 259,106 245,106" fill="#ff2a55" filter="url(#redGlow)"/>

    <!-- Crisp Aligned Razor Teeth Strictly Inside Upper & Lower Jaw -->
    <path d="M266,121 L272,127 L278,121 L284,127 L290,120 L297,126 L303,119"
          fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M262,132 L268,127 L274,134 L281,129 L287,136 L293,132"
          fill="none" stroke="#00f0ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Broad Swept Orca Pectoral Hydrofoil Flipper -->
    <path d="M180,154 C166,178 152,202 146,216 C166,212 192,192 214,160 Z"
          fill="#081222" stroke="#00f0ff" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="186" y1="160" x2="162" y2="202" stroke="#b84dff" stroke-width="1.6"/>

    <!-- Tactical Circuit Traces along Armored Flank -->
    <path d="M132,148 L174,128 L214,128 M152,154 L190,137 L220,137"
          fill="none" stroke="rgba(0,240,255,0.52)" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="214" cy="128" r="2.4" fill="#00ff9d"/>
    <circle cx="220" cy="137" r="2.4" fill="#00f0ff"/>

    <!-- Plasma Shockwave Impact Arc between Jaws and C2 Core -->
    <path d="M316,104 L332,124 L314,144" fill="none" stroke="#ffffff" stroke-width="2.4" filter="url(#bfGlow)"/>
  </g>

  <!-- Military HUD Corner Brackets & Clean Non-Overlapping Telemetry -->
  <g stroke="rgba(0,240,255,0.55)" stroke-width="2" fill="none">
    <path d="M12 28 L12 12 L28 12"/>
    <path d="M432 12 L448 12 L448 28"/>
    <path d="M12 232 L12 248 L28 248"/>
    <path d="M432 248 L448 248 L448 232"/>
  </g>
  <text x="24" y="29" fill="#00f0ff" font-family="monospace" font-size="11" font-weight="bold" letter-spacing="1.6">BLACKFISH // APEX THREAT HUNTER</text>
  <text x="436" y="29" text-anchor="end" fill="#ff2a55" font-family="monospace" font-size="10" font-weight="bold" letter-spacing="1.2">C2 LOCK :: INTERCEPT</text>
  <text x="24" y="242" fill="#768fa8" font-family="monospace" font-size="9.5" letter-spacing="1.1">ORCA-0xBF // SWARM KILL-CHAIN</text>
  <text x="436" y="242" text-anchor="end" fill="#00ff9d" font-family="monospace" font-size="9.5" letter-spacing="1.1">PURE HAND-CODED SVG</text>
</svg>`,

  // ── 7. Animated Glitching Hologram Crew Avatars (Comms Banner) ─────────────
  crewAvatars: {
    vex: `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,3 51,15 51,41 28,53 5,41 5,15" fill="#061220" stroke="#00f0ff" stroke-width="2.2"/>
      <path d="M16 19 L22 30 L28 24 L34 30 L40 19 L37 39 L28 45 L19 39 Z" fill="rgba(0,240,255,0.16)" stroke="#00f0ff" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="20" y1="31" x2="26" y2="33" stroke="#00ff9d" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="36" y1="31" x2="30" y2="33" stroke="#00ff9d" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    kraken: `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,3 51,15 51,41 28,53 5,41 5,15" fill="#1a060e" stroke="#ff2a55" stroke-width="2.2"/>
      <path d="M18 28 C18 16 38 16 38 28 C38 33 34 35 34 35 L39 44 M28 35 L28 45 M22 35 L17 44 M19 32 L12 38 M37 32 L44 38" fill="none" stroke="#ff2a55" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="24" cy="26" r="2.3" fill="#ffb000"/>
      <circle cx="32" cy="26" r="2.3" fill="#ffb000"/>
    </svg>`,
    zeromint: `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,3 51,15 51,41 28,53 5,41 5,15" fill="#061a14" stroke="#00ff9d" stroke-width="2.2"/>
      <circle cx="28" cy="26" r="10" fill="none" stroke="#00ff9d" stroke-width="2.2"/>
      <path d="M16 26 L40 26 M28 14 L28 38" stroke="#00f0ff" stroke-width="1.6"/>
      <circle cx="28" cy="26" r="3.5" fill="#00ff9d"/>
      <path d="M18 42 Q28 36 38 42" fill="none" stroke="#00ff9d" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    phantomix: `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,3 51,15 51,41 28,53 5,41 5,15" fill="#140822" stroke="#b84dff" stroke-width="2.2"/>
      <path d="M14 34 C18 18 38 18 42 34" fill="none" stroke="#b84dff" stroke-width="2.4" stroke-dasharray="5 3"/>
      <path d="M17 28 L28 18 L39 28 L28 38 Z" fill="rgba(184,77,255,0.22)" stroke="#00f0ff" stroke-width="2"/>
      <circle cx="28" cy="28" r="3.5" fill="#ffffff"/>
    </svg>`,
    nyx: `<svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,3 51,15 51,41 28,53 5,41 5,15" fill="#041822" stroke="#00f0ff" stroke-width="2.2"/>
      <path d="M15 24 L28 14 L41 24 L36 38 L28 43 L20 38 Z" fill="rgba(0,240,255,0.14)" stroke="#00f0ff" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="18,26 27,26 25,31 19,31" fill="#ffb000"/>
      <polygon points="29,26 38,26 37,31 31,31" fill="#ffb000"/>
      <path d="M23 36 L28 38 L33 36" fill="none" stroke="#00ff9d" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },

  // Helper: convert SVG markup string into cached HTMLImageElement for 60 FPS Canvas2D drawing!
  _imgCache: {},
  getSprite(key, svgMarkup) {
    if (this._imgCache[key]) return this._imgCache[key];
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgMarkup.trim());
    this._imgCache[key] = img;
    return img;
  },
};
