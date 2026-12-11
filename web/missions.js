// GHOSTWIRE // PROTOCOL v2.0 — Connected Meridian Conspiracy, Tutorial, Consumables, Themes & Endless Generator

window.GHOST_DATA = {
  // Outside Autonomous Teammates — call them in mid-op to distract the SOC or run cover!
  crew: [
    {
      id: "kraken",
      name: "KRAKEN",
      role: "DMZ TRAFFIC FLOOD",
      key: "F1",
      color: "#ff2a55",
      cooldown: 32,
      short: "Flood DMZ → pull ALL Hunters 9s",
      desc: "Outside botnet crew lights up the perimeter edge, yanking every SOC Hunter back to DMZ-EDGE for 9 seconds while you rip the vault.",
      callLine: "KRAKEN: Lightin' up their DMZ edge with 1.4 Tbps noise! Every Hunter just turned around — go grab that vault!",
    },
    {
      id: "zeromint",
      name: "ZERO-MINT",
      role: "EXTERNAL WINGMAN",
      key: "F2",
      color: "#00ff9d",
      cooldown: 28,
      short: "Auto-RECON 2 nodes + -40% SIEM 10s",
      desc: "Partner red-teamer probes 2 unscanned nodes externally (exposing Canaries safely) and masks your SIEM signature -40% for 10s.",
      callLine: "ZERO-MINT: Mapped two blind hops from outside and spoofing your TLS fingerprint — SIEM dampened -40% for 10s!",
    },
    {
      id: "phantomix",
      name: "PHANTOM-IX",
      role: "BGP ROUTE FIXER",
      key: "F3",
      color: "#b84dff",
      cooldown: 36,
      short: "-28% SIEM or +8s Trace pushback",
      desc: "Injects an emergency BGP dark-fiber detour — cools SIEM -28% or stalls Active Trace +8.0s without burning a permanent relay!",
      callLine: "PHANTOM-IX: Announced emergency BGP detour through Frankfurt — trace pushed back without torching your relays!",
    },
  ],

  // Payload Crafting Lab — equip 1 signature 0-Day Mod before launching an op!
  payloadMods: [
    {
      id: "stock",
      name: "CLEAN LOADER v1",
      cost: 0,
      color: "#00f0ff",
      desc: "Standard low-footprint payload loader. Balanced noise and speed.",
    },
    {
      id: "worm_jump",
      name: "WORM JUMP 0-DAY",
      cost: 420,
      color: "#00ff9d",
      desc: "Lateral auto-recon: breaching any node automatically RECONs all adjacent hops (instantly revealing hidden Canaries!).",
    },
    {
      id: "sleeper_rootkit",
      name: "SLEEPER ROOTKIT",
      cost: 560,
      color: "#b84dff",
      desc: "Every compromised DB or JUMP node silently scrubs its own auth logs passively — no Scrubber RAM slot required!",
    },
    {
      id: "mirror_trap",
      name: "MIRROR COUNTER-ICE",
      cost: 680,
      color: "#ffb000",
      desc: "Reflects the first SOC Hunter detection on each op into a 4.5s EMP stun on that Hunter with ZERO SIEM spike!",
    },
  ],

  themes: [
    {
      id: "cyan",
      name: "CYBER CYAN",
      reqText: "Default Deck Theme",
      reqCheck: () => true,
      accent: "#00f0ff",
      accentSoft: "rgba(0, 240, 255, 0.22)",
    },
    {
      id: "amber",
      name: "AMBER PHOSPHOR",
      reqText: "Earn 1 GHOST Medal",
      reqCheck: (p) => (p.stats.ghostRuns || 0) >= 1,
      accent: "#ffb000",
      accentSoft: "rgba(255, 176, 0, 0.24)",
    },
    {
      id: "violet",
      name: "NEON VIOLET",
      reqText: "Clear 3 Contracts",
      reqCheck: (p) => (p.completedOps || []).length >= 3,
      accent: "#c066ff",
      accentSoft: "rgba(192, 102, 255, 0.26)",
    },
    {
      id: "crimson",
      name: "CRIMSON BLACKICE",
      reqText: "Clear OP 05 // PROJECT BLACKGLASS",
      reqCheck: (p) => (p.completedOps || []).includes("op05"),
      accent: "#ff3864",
      accentSoft: "rgba(255, 56, 100, 0.26)",
    },
  ],

  consumables: [
    {
      id: "emp_spike",
      name: "EMP SPIKE",
      key: "Z",
      cost: 120,
      color: "#00f0ff",
      short: "Freeze all SOC Hunters 6.5s",
      desc: "Injects a localized packet storm that freezes every SOC Hunter drone in place for 6.5 seconds.",
    },
    {
      id: "ghost_clone",
      name: "GHOST CLONE",
      key: "C",
      cost: 130,
      color: "#00ff9d",
      short: "Mask all hot logs 12s",
      desc: "Spoofs clean audit logs across every compromised node for 12 seconds so Hunters glide right past you.",
    },
    {
      id: "zero_inject",
      name: "0-DAY INJECT",
      key: "V",
      cost: 150,
      color: "#ffb000",
      short: "+45% instant task burst",
      desc: "Slams an active Recon, Breach, or Vault Exfil forward by +45% immediately with zero extra SIEM spike.",
    },
  ],

  relays: [
    {
      id: "reykjavik",
      name: "REYKJAVIK-04",
      region: "IS",
      perk: "+30% Trace Runway",
      desc: "Cold-storage colocation relay. Slows incoming SOC trace clocks.",
      traceBonus: 0.30,
      noiseMod: 0.0,
      exfilMod: 0.0,
      rebuyCost: 220,
    },
    {
      id: "zurich",
      name: "ZURICH-PRIV",
      region: "CH",
      perk: "-18% SIEM Noise",
      desc: "Encrypted banking fiber hop. Dampens IDS telemetry spikes.",
      traceBonus: 0.12,
      noiseMod: -0.18,
      exfilMod: 0.0,
      rebuyCost: 240,
    },
    {
      id: "osaka",
      name: "OSAKA-IXP",
      region: "JP",
      perk: "+35% Exfil Pipe",
      desc: "High-throughput Pacific peering node. Accelerates vault rips.",
      traceBonus: 0.08,
      noiseMod: 0.04,
      exfilMod: 0.35,
      rebuyCost: 240,
    },
    {
      id: "bucharest",
      name: "BUCHAREST-DC",
      region: "RO",
      perk: "+20% Trace & +15% Speed",
      desc: "Bulletproof dark-rack VPS. Solid all-around bounce node.",
      traceBonus: 0.20,
      noiseMod: -0.05,
      exfilMod: 0.15,
      rebuyCost: 200,
    },
    {
      id: "singapore",
      name: "SG-BACKBONE",
      region: "SG",
      perk: "-12% Noise & +20% Exfil",
      desc: "Subsea trunk mirror with stealth muxing.",
      traceBonus: 0.14,
      noiseMod: -0.12,
      exfilMod: 0.20,
      rebuyCost: 260,
    },
    {
      id: "panama",
      name: "PANAMA-SHELL",
      region: "PA",
      perk: "Cheap Sacrificial Burn",
      desc: "Burnable shell proxy. Cheap to replace when you torch a trace.",
      traceBonus: 0.18,
      noiseMod: 0.0,
      exfilMod: 0.0,
      rebuyCost: 110,
    },
  ],

  upgrades: [
    {
      id: "deckRam",
      name: "SWARM DECK RAM",
      maxLevel: 3,
      costs: [350, 700, 1200],
      desc: "+1 simultaneous autonomous agent slot per level (starts at 2).",
    },
    {
      id: "zeroDay",
      name: "ZERO-DAY TOOLKIT",
      maxLevel: 3,
      costs: [400, 800, 1350],
      desc: "-16% breach duration and -14% breach SIEM noise per level.",
    },
    {
      id: "ghostScrubber",
      name: "GHOST SCRUBBER v2",
      maxLevel: 3,
      costs: [320, 650, 1100],
      desc: "+35% faster log scrubbing and stronger Scrubber daemon decay.",
    },
    {
      id: "exfilPipe",
      name: "MULTI-STREAM PIPE",
      maxLevel: 3,
      costs: [380, 760, 1250],
      desc: "+28% vault exfiltration speed across both Drip and Full-Rip modes.",
    },
    {
      id: "chaffSuite",
      name: "SWARM AI OVERCLOCK",
      maxLevel: 3,
      costs: [360, 720, 1150],
      desc: "Longer Chaff lures, faster Siphon credit harvest, +25% Relay Burn stall.",
    },
  ],

  contracts: [
    {
      id: "op00",
      code: "OP 00 // GHOST HANDSHAKE",
      corp: "SANDBOX RANGE (TUTORIAL)",
      difficulty: "60s GUIDED BRIEFING",
      reward: 250,
      timeLimit: 0,
      traceBase: 45,
      hunterCount: 0,
      hunterSpeed: 0.18,
      isTutorial: true,
      handlerIntro: "VEX: Welcome to the deck, ghost. Quick 60-second live drill — follow the pulsing cyan rings and pull the test ledger clean.",
      brief:
        "Interactive live-fire walkthrough hosted on VEX's dead-drop range. Learn Recon, Breach, Autonomous Agent Swarms, Log Scrubbing, and clean extraction in under a minute.",
      twist: "Guided tutorial: zero Hunters, zero Heat penalty, +250₡ starter stipend on completion.",
      dossier: {
        title: "INTERCEPT #00 — VEX HANDLER PROTOCOL",
        classification: "EYES ONLY // GHOSTWIRE",
        body: "Rule 1: Never breach blind — corporate SOCs love planting Canary traps disguised as databases. Rule 2: Hot logs summon Hunters and kill your +40% Ghost Bonus. Drop a SCRUBBER daemon on your main pivot. Rule 3: If Active Trace locks your chain, torch a relay [B] to buy runway, finish the rip, and vanish.",
      },
      nodes: [
        { id: "dmz", label: "RANGE-DMZ", type: "DMZ", x: 0.16, y: 0.50, sec: 1, entry: true },
        { id: "jmp", label: "PIVOT-BOX", type: "JUMP", x: 0.48, y: 0.34, sec: 1, bonusCredits: 100 },
        { id: "can", label: "DECOY-DB", type: "HONEYPOT", x: 0.48, y: 0.72, sec: 1 },
        { id: "core", label: "TEST-VAULT", type: "CORE", x: 0.82, y: 0.50, sec: 1, objective: true, exfilSize: 70 },
      ],
      edges: [
        ["dmz", "jmp"], ["dmz", "can"],
        ["jmp", "core"], ["can", "core"],
      ],
      hunters: [],
    },
    {
      id: "op01",
      code: "OP 01 // GLASS LEDGER",
      corp: "HELIOS BIO-LOGISTICS",
      difficulty: "ACT I — RECON & INFIL",
      reward: 540,
      timeLimit: 0,
      traceBase: 36,
      hunterCount: 1,
      hunterSpeed: 0.22,
      handlerIntro: "VEX: Routine whistleblower job — Helios buried Phase-3 failure audits inside LEDGER-VAULT. Keep your trail cold; something about their billing header smells off.",
      midTwist: {
        triggerPct: 0.5,
        kind: "bonus_vault",
        msg: "VEX: Hold up — hidden wire transfer spotted on OPS-DB! Offshore routing to VALKYRIE FINTECH (+240₡ bonus intel unlocked!).",
      },
      brief:
        "Helios quietly buried clinical failure audits inside their regional ledger. Route through your relays, recon the topology, siphon the ledger, scrub hot logs, and jack out clean.",
      twist: "A single SOC Scanner patrols the perimeter. Keep SIEM below 100% or Active Trace locks onto your bounce chain.",
      dossier: {
        title: "INTERCEPT #01 — HELIOS WIRE LEDGER",
        classification: "ACT I // MERIDIAN TRAIL",
        body: "Buried beneath 14,000 routine cold-chain manifests sits a recurring $18.4M wire to 'VALKYRIE DARK-POOL SETTLEMENT #77'. Helios isn't hiding bad lab data — they're paying a shadow clearinghouse to silence federal auditors. Follow the money into Valkyrie.",
      },
      nodes: [
        { id: "dmz", label: "DMZ-EDGE", type: "DMZ", x: 0.14, y: 0.50, sec: 1, entry: true },
        { id: "px1", label: "REV-PROXY", type: "PROXY", x: 0.34, y: 0.26, sec: 1 },
        { id: "jmp", label: "JUMP-01", type: "JUMP", x: 0.36, y: 0.74, sec: 2 },
        { id: "iam", label: "IAM-AUTH", type: "IAM", x: 0.60, y: 0.28, sec: 2, bonusCredits: 140 },
        { id: "db1", label: "OPS-DB", type: "DB", x: 0.60, y: 0.74, sec: 2, bonusCredits: 120 },
        { id: "core", label: "LEDGER-VAULT", type: "CORE", x: 0.85, y: 0.50, sec: 3, objective: true, exfilSize: 100 },
      ],
      edges: [
        ["dmz", "px1"], ["dmz", "jmp"],
        ["px1", "iam"], ["px1", "jmp"],
        ["jmp", "db1"], ["iam", "core"], ["db1", "core"],
      ],
      hunters: [{ id: "H1", start: "iam", patrol: ["iam", "px1", "jmp", "db1", "core"] }],
    },
    {
      id: "op02",
      code: "OP 02 // HONEYPOT SYNDICATE",
      corp: "VALKYRIE FINTECH",
      difficulty: "ACT II — CANARY TRAPS",
      reward: 800,
      timeLimit: 0,
      traceBase: 34,
      hunterCount: 1,
      hunterSpeed: 0.27,
      handlerIntro: "VEX: Helios wired $18M straight into Valkyrie's dark-pool core. Careful — Valkyrie baits intruders with fake DB mirrors. RECON before you touch anything.",
      midTwist: {
        triggerPct: 0.5,
        kind: "cipher_spike",
        msg: "VEX: Valkyrie DLP just rotated vault keys! SIEM spike +22 — drop CHAFF or hit EMP SPIKE if the Hunter closes in!",
      },
      brief:
        "Valkyrie launders hush-money off an unindexed settlement vault — and plants live Canary Traps that look identical to real databases until you RECON them.",
      twist: "Never breach blind! Breaching an un-reconned CANARY node instantly trips Active Trace. Deploy CHAFF SWARMS to bait the Hunter off your lane.",
      dossier: {
        title: "INTERCEPT #02 — VALKYRIE ESCROW KEY",
        classification: "ACT II // MERIDIAN TRAIL",
        body: "Account #77 isn't paying journalists — it's buying zero-day persistence firmware from AEGIS DEFENSE CLOUD. Sign-off signature belongs to an executive director codenamed 'BLACKGLASS'. Next hop: Aegis's air-gapped telemetry cloud.",
      },
      nodes: [
        { id: "dmz", label: "EDGE-GW", type: "DMZ", x: 0.12, y: 0.50, sec: 1, entry: true },
        { id: "px1", label: "WAF-NORTH", type: "PROXY", x: 0.30, y: 0.22, sec: 2 },
        { id: "px2", label: "WAF-SOUTH", type: "PROXY", x: 0.30, y: 0.78, sec: 2 },
        { id: "can1", label: "LEDGER-MIRROR", type: "HONEYPOT", x: 0.52, y: 0.20, sec: 2 },
        { id: "jmp", label: "BASTION-07", type: "JUMP", x: 0.50, y: 0.52, sec: 2, bonusCredits: 160 },
        { id: "can2", label: "SETTLE-CACHE", type: "HONEYPOT", x: 0.54, y: 0.82, sec: 2 },
        { id: "iam", label: "KEY-HSM", type: "IAM", x: 0.72, y: 0.34, sec: 3, bonusCredits: 220 },
        { id: "core", label: "DARKPOOL-CORE", type: "CORE", x: 0.88, y: 0.55, sec: 3, objective: true, exfilSize: 120 },
      ],
      edges: [
        ["dmz", "px1"], ["dmz", "px2"], ["dmz", "jmp"],
        ["px1", "can1"], ["px1", "jmp"],
        ["px2", "can2"], ["px2", "jmp"],
        ["can1", "iam"], ["jmp", "iam"], ["jmp", "core"],
        ["can2", "core"], ["iam", "core"],
      ],
      hunters: [{ id: "H1", start: "core", patrol: ["core", "iam", "jmp", "px1", "px2"] }],
    },
    {
      id: "op03",
      code: "OP 03 // DOUBLE BLIND",
      corp: "AEGIS DEFENSE CLOUD",
      difficulty: "ACT III — AIR-GAP GATE",
      reward: 1150,
      timeLimit: 0,
      traceBase: 32,
      hunterCount: 2,
      hunterSpeed: 0.28,
      handlerIntro: "VEX: Aegis locked the Blackglass firmware behind a hardware Air-Gap. Crack IAM-CTRL on the North Wing to drop the lock — two SOC Hunters are sweeping both wings.",
      midTwist: {
        triggerPct: 0.5,
        kind: "hunter_boost",
        msg: "VEX: Aegis automated response just overclocked their Hunter sweeps! Keep your SCRUBBER running or pop GHOST CLONE!",
      },
      brief:
        "Aegis sealed their autonomous telemetry behind a hardware Air-Gap Gate. Compromise IAM-CTRL on the North Wing to unlock the Vault Gate on the South Wing.",
      twist: "CORE is LOCKED until IAM-CTRL is breached. Two SOC Hunters sweep simultaneously — orchestrate SCRUBBER + CHAFF swarms.",
      dossier: {
        title: "INTERCEPT #03 — ORBITAL DROP SCHEDULE",
        classification: "ACT III // MERIDIAN TRAIL",
        body: "The Aegis firmware never travels over terrestrial fiber. It's beamed via KESTREL ORBITAL's low-earth transponder every 6 hours directly to offshore Meridian Sovereign racks. We have one 150-second orbital pass tonight.",
      },
      nodes: [
        { id: "dmz", label: "INGRESS-01", type: "DMZ", x: 0.10, y: 0.50, sec: 1, entry: true },
        { id: "n1", label: "NORTH-PROXY", type: "PROXY", x: 0.28, y: 0.22, sec: 2 },
        { id: "s1", label: "SOUTH-PROXY", type: "PROXY", x: 0.28, y: 0.78, sec: 2 },
        { id: "mid", label: "SIEM-RELAY", type: "JUMP", x: 0.44, y: 0.50, sec: 2, bonusCredits: 180 },
        { id: "can1", label: "AUDIT-DECOY", type: "HONEYPOT", x: 0.56, y: 0.22, sec: 2 },
        { id: "iam", label: "IAM-CTRL", type: "GATE", x: 0.74, y: 0.20, sec: 3, unlocks: "core", bonusCredits: 240 },
        { id: "db1", label: "TELEMETRY-DB", type: "DB", x: 0.62, y: 0.78, sec: 3, bonusCredits: 260 },
        { id: "core", label: "AIRGAP-CORE", type: "CORE", x: 0.88, y: 0.60, sec: 4, locked: true, objective: true, exfilSize: 135 },
      ],
      edges: [
        ["dmz", "n1"], ["dmz", "s1"], ["dmz", "mid"],
        ["n1", "can1"], ["n1", "mid"], ["n1", "iam"],
        ["mid", "iam"], ["mid", "db1"],
        ["s1", "mid"], ["s1", "db1"],
        ["can1", "iam"], ["iam", "core"], ["db1", "core"],
      ],
      hunters: [
        { id: "H1", role: "SENTINEL", start: "iam", patrol: ["iam", "n1", "mid", "can1"] },
        { id: "H2", role: "WATCHER", start: "db1", patrol: ["db1", "core", "mid", "s1"] },
      ],
    },
    {
      id: "op04",
      code: "OP 04 // DEAD-DROP SATELLITE",
      corp: "KESTREL ORBITAL",
      difficulty: "ACT IV — 150s UPLINK WINDOW",
      reward: 1600,
      timeLimit: 150,
      traceBase: 30,
      hunterCount: 2,
      hunterSpeed: 0.32,
      handlerIntro: "VEX: Kestrel-9 just broke the horizon — 150 seconds before line-of-sight dies. Pull BOTH orbital vaults before we lose carrier!",
      midTwist: {
        triggerPct: 0.5,
        kind: "bonus_vault",
        msg: "VEX: Wait — Meridian's kill-list is in the telemetry buffer! They already flagged YOUR proxy signature! Pull the firmware & get out!",
      },
      brief:
        "Kestrel's low-orbit transponder passes overhead for 150 seconds. Crack BOTH telemetry vaults before the satellite drops below the horizon — and get off the wire alive.",
      twist: "Hard 150s mission clock + DUAL CORE EXFIL! Deploy SIPHON + OVERCLOCK agents to parallel-drain while dodging two fast Hunters.",
      dossier: {
        title: "INTERCEPT #04 — MERIDIAN TARGET DOSSIER",
        classification: "ACT IV // BURN NOTICE",
        body: "Meridian Sovereign Core isn't just brokering zero-days — they're mapping independent researchers who got too close. Your Zurich relay fingerprint is already on page 3. Only one move left: hit Project Blackglass first and leak their entire client roster.",
      },
      nodes: [
        { id: "dmz", label: "GROUND-LINK", type: "DMZ", x: 0.10, y: 0.50, sec: 2, entry: true },
        { id: "p1", label: "UPLINK-MUX", type: "PROXY", x: 0.26, y: 0.26, sec: 2 },
        { id: "p2", label: "TELEM-MUX", type: "PROXY", x: 0.26, y: 0.74, sec: 2 },
        { id: "j1", label: "ORBIT-JUMP", type: "JUMP", x: 0.46, y: 0.50, sec: 3, bonusCredits: 220 },
        { id: "c1", label: "BEACON-TRAP", type: "HONEYPOT", x: 0.46, y: 0.16, sec: 2 },
        { id: "g1", label: "CRYPTO-KEY", type: "GATE", x: 0.64, y: 0.50, sec: 3, unlocks: "core2", bonusCredits: 260 },
        { id: "core1", label: "SAT-MANIFEST", type: "CORE", x: 0.82, y: 0.24, sec: 3, objective: true, exfilSize: 95 },
        { id: "core2", label: "BLACKBOX-FW", type: "CORE", x: 0.86, y: 0.74, sec: 4, locked: true, objective: true, exfilSize: 110 },
      ],
      edges: [
        ["dmz", "p1"], ["dmz", "p2"],
        ["p1", "c1"], ["p1", "j1"], ["p1", "core1"],
        ["p2", "j1"], ["p2", "core2"],
        ["c1", "core1"], ["j1", "g1"], ["j1", "core1"],
        ["g1", "core1"], ["g1", "core2"],
      ],
      hunters: [
        { id: "H1", role: "TRACER", start: "core1", patrol: ["core1", "p1", "j1", "g1"] },
        { id: "H2", role: "SENTINEL", start: "core2", patrol: ["core2", "p2", "j1", "g1"] },
      ],
    },
    {
      id: "op05",
      code: "OP 05 // PROJECT BLACKGLASS",
      corp: "MERIDIAN SOVEREIGN CORE",
      difficulty: "ACT V — FINAL HEIST",
      reward: 2500,
      timeLimit: 185,
      traceBase: 28,
      hunterCount: 2,
      hunterSpeed: 0.36,
      handlerIntro: "VEX: This is it — Meridian's offshore sovereign fortress. Bring upgraded Deck RAM, full consumables, and sacrificial relays. Burn Blackglass to the ground.",
      midTwist: {
        triggerPct: 0.5,
        kind: "emergency_hunter",
        msg: "VEX: EMERGENCY!! Meridian just spun up a THIRD BLACK-ICE HUNTER (H3) from the Core! Pop EMP SPIKE and finish the rip!",
      },
      brief:
        "The crown jewel. Meridian's offshore zero-day broker vault sits behind dual honeypots, an IAM air-gap lock, and an aggressive hunter swarm. Pull Project Blackglass into the light.",
      twist: "Full fortress: 10 nodes, dual Canaries, Air-Gap Gate, dual Objective Cores, and an Emergency 3rd Hunter at 50% Exfil!",
      dossier: {
        title: "INTERCEPT #05 — PROJECT BLACKGLASS PUBLIC DUMP",
        classification: "DECLASSIFIED // WORLDWIDE BROADCAST",
        body: "At 03:14 UTC, 4.2 TB of Meridian Sovereign Core broker logs, Helios payouts, Valkyrie wash ledgers, and Aegis kill-switch keys hit every public CERT mirror simultaneously. Meridian's board dissolved by sunrise. Your relays are ghosts in the static. Well played, operator. — VEX",
      },
      nodes: [
        { id: "dmz", label: "EDGE-BORDER", type: "DMZ", x: 0.08, y: 0.50, sec: 2, entry: true },
        { id: "p1", label: "WAF-ALPHA", type: "PROXY", x: 0.24, y: 0.20, sec: 2 },
        { id: "p2", label: "WAF-OMEGA", type: "PROXY", x: 0.24, y: 0.80, sec: 2 },
        { id: "j1", label: "CORP-BASTION", type: "JUMP", x: 0.38, y: 0.50, sec: 3, bonusCredits: 280 },
        { id: "can1", label: "VAULT-ECHO", type: "HONEYPOT", x: 0.50, y: 0.16, sec: 3 },
        { id: "can2", label: "LEDGER-BAIT", type: "HONEYPOT", x: 0.50, y: 0.84, sec: 3 },
        { id: "gate", label: "SOVEREIGN-IAM", type: "GATE", x: 0.62, y: 0.42, sec: 4, unlocks: "core2", bonusCredits: 360 },
        { id: "db1", label: "BROKER-INDEX", type: "DB", x: 0.62, y: 0.68, sec: 3, bonusCredits: 320 },
        { id: "core1", label: "CLIENT-ROSTER", type: "CORE", x: 0.86, y: 0.24, sec: 4, objective: true, exfilSize: 120 },
        { id: "core2", label: "BLACKGLASS-0DAY", type: "CORE", x: 0.90, y: 0.68, sec: 4, locked: true, objective: true, exfilSize: 145 },
      ],
      edges: [
        ["dmz", "p1"], ["dmz", "p2"], ["dmz", "j1"],
        ["p1", "can1"], ["p1", "j1"],
        ["p2", "can2"], ["p2", "j1"],
        ["j1", "gate"], ["j1", "db1"],
        ["can1", "core1"], ["gate", "core1"], ["gate", "core2"],
        ["db1", "core2"], ["can2", "db1"],
      ],
      hunters: [
        { id: "H1", role: "SENTINEL", start: "core1", patrol: ["core1", "gate", "j1", "p1", "can1"] },
        { id: "H2", role: "TRACER", start: "core2", patrol: ["core2", "db1", "j1", "p2", "gate"] },
      ],
    },
  ],

  generateEndless(tier = 1, seedStr = null, customOpId = null) {
    // Deterministic Mulberry32 PRNG when seedStr is provided (for Daily Challenge & Share Codes!)
    const rawSeed = seedStr || Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, "0");
    const cleanHex = rawSeed.replace(/[^A-F0-9]/gi, "").toUpperCase().padEnd(8, "A").slice(0, 8);
    let state = parseInt(cleanHex, 16) >>> 0;
    const rng = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const corps = [
      "OMNIGRID SYSTEMS", "NEXUS BIOWORKS", "CERBERUS QUANTUM", "VANGUARD TELECOM",
      "STRATOS ENERGY", "CHRONOS CLEARING", "OBSIDIAN AEROSPACE", "SOLARIS SYNTHETICS",
    ];
    const codenames = [
      "SILENT WIRE", "RED MERCURY", "GLASS HORIZON", "NIGHTFALL LEDGER",
      "PHANTOM ROUTE", "COLD MIRROR", "IRON VEIL", "ZERO PULSE",
    ];
    const corp = corps[Math.floor(rng() * corps.length)];
    const cname = codenames[Math.floor(rng() * codenames.length)];
    const secBase = Math.min(4, 2 + Math.floor(tier / 2));
    const hasGate = tier >= 2;
    const dualCore = tier >= 3;
    const shareCode = `BF-${cleanHex.slice(0, 4)}-${cleanHex.slice(4, 8)}`;

    const nodes = [
      { id: "dmz", label: "DMZ-EDGE", type: "DMZ", x: 0.10, y: 0.50, sec: 1, entry: true },
      { id: "p1", label: "PROXY-N", type: "PROXY", x: 0.27, y: 0.22 + rng() * 0.08, sec: Math.min(3, secBase) },
      { id: "p2", label: "PROXY-S", type: "PROXY", x: 0.27, y: 0.72 + rng() * 0.08, sec: Math.min(3, secBase) },
      { id: "j1", label: "JUMP-CORE", type: "JUMP", x: 0.45, y: 0.46 + rng() * 0.10, sec: secBase, bonusCredits: 160 + tier * 40 },
      { id: "c1", label: "DECOY-NODE", type: "HONEYPOT", x: 0.50, y: rng() > 0.5 ? 0.16 : 0.84, sec: secBase },
      {
        id: "m1",
        label: hasGate ? "IAM-LOCK" : "VAULT-DB",
        type: hasGate ? "GATE" : "DB",
        x: 0.65,
        y: 0.30 + rng() * 0.08,
        sec: Math.min(4, secBase + 1),
        unlocks: hasGate ? "core1" : undefined,
        bonusCredits: 220 + tier * 50,
      },
      { id: "m2", label: "CACHE-DB", type: "DB", x: 0.64, y: 0.72 + rng() * 0.06, sec: secBase, bonusCredits: 180 + tier * 45 },
      {
        id: "core1",
        label: "PRIMARY-VAULT",
        type: "CORE",
        x: 0.87,
        y: dualCore ? 0.28 : 0.50,
        sec: Math.min(4, secBase + 1),
        locked: hasGate,
        objective: true,
        exfilSize: 105 + tier * 15,
      },
    ];
    const edges = [
      ["dmz", "p1"], ["dmz", "p2"], ["dmz", "j1"],
      ["p1", "c1"], ["p1", "j1"], ["p1", "m1"],
      ["p2", "j1"], ["p2", "m2"],
      ["j1", "m1"], ["j1", "m2"],
      ["c1", "m1"], ["m1", "core1"], ["m2", "core1"],
    ];

    if (dualCore) {
      nodes.push({
        id: "core2",
        label: "SHADOW-CORE",
        type: "CORE",
        x: 0.87,
        y: 0.73,
        sec: 4,
        objective: true,
        exfilSize: 100 + tier * 12,
      });
      edges.push(["m2", "core2"], ["m1", "core2"]);
    }

    const hunters = [{ id: "H1", role: tier >= 2 ? "SENTINEL" : "WATCHER", start: "core1", patrol: ["core1", "m1", "j1", "p1"] }];
    if (tier >= 2) {
      hunters.push({ id: "H2", role: "TRACER", start: "m2", patrol: [dualCore ? "core2" : "core1", "m2", "j1", "p2"] });
    }

    const isDaily = customOpId && customOpId.startsWith("daily_");
    return {
      id: customOpId || (seedStr ? `seed_${cleanHex}` : `endless_t${tier}`),
      code: isDaily ? `DAILY // ${shareCode}` : `SEED ${shareCode} // ${cname}`,
      shareCode,
      corp,
      difficulty: isDaily ? `DAILY CHALLENGE · TIER ${tier}` : `ENDLESS TIER ${tier}`,
      reward: 720 + tier * 380,
      timeLimit: tier >= 3 ? Math.max(130, 195 - tier * 10) : 0,
      traceBase: Math.max(24, 36 - tier * 2),
      hunterCount: hunters.length,
      hunterSpeed: Math.min(0.42, 0.24 + tier * 0.035),
      handlerIntro: isDaily
        ? `VEX: Today's global Daily Seed (${shareCode}) against ${corp}. Same map for every operator worldwide — post a Ghost time!`
        : `VEX: Black-bag seed ${shareCode} on ${corp}. Call in KRAKEN or ZERO-MINT if the SOC boxes you in.`,
      midTwist: {
        triggerPct: 0.5,
        kind: tier >= 3 ? "emergency_hunter" : "cipher_spike",
        msg:
          tier >= 3
            ? "VEX: SOC just scrambled a backup TRACER Drone onto the core! Call KRAKEN or pop EMP!"
            : "VEX: Target DLP spiked on half-exfil (+20 SIEM) — stay sharp!",
      },
      brief: `Deterministic black-bag fortress (${shareCode}) against ${corp}. Share this seed code so anyone can run the exact same topology.`,
      twist: hasGate
        ? "IAM Air-Gap active + Specialist SENTINEL/TRACER Hunters. Unlock IAM-LOCK before breaching Primary Vault."
        : "Procedural patrol timing and live Canary placement. Call your Outside Crew or burn relays to escape.",
      nodes,
      edges,
      hunters,
      isEndless: !isDaily,
      isDaily,
      tier,
    };
  },
};
