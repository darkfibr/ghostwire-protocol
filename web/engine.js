// GHOSTWIRE // PROTOCOL v3.0 APEX EDITION
// Audio-Reactive 60/120fps Canvas2D + 3D Wireframe Globe + Outside Crew Teammates +
// Clutch ICE-Breaker Mini-Games + Payload Crafting Lab + Specialist Hunters + Daily Global Board

(() => {
  const SAVE_KEY = "ghostwire_protocol_v3";
  const LEGACY_KEYS = ["ghostwire_protocol_v2", "ghostwire_protocol_v1"];
  const API_URL = "https://blackfish-defended.com/play/ghostwire/api.php";

  const BASE_COLORS = {
    bg: "#05080f",
    grid: "rgba(0, 240, 255, 0.045)",
    cyan: "#00f0ff",
    emerald: "#00ff9d",
    amber: "#ffb000",
    crimson: "#ff2a55",
    violet: "#b84dff",
    slate: "#4b627e",
    text: "#dceef8",
    muted: "#748ca6",
  };

  const AGENT_TYPES = {
    siphon: { id: "siphon", name: "SIPHON", color: BASE_COLORS.violet, key: "Q", desc: "Auto-harvests bonus credits & passively drips Core exfil." },
    chaff: { id: "chaff", name: "CHAFF", color: BASE_COLORS.amber, key: "W", desc: "Emits decoy telemetry, luring SOC Hunters to this node." },
    scrubber: { id: "scrubber", name: "SCRUBBER", color: BASE_COLORS.emerald, key: "E", desc: "Continuously wipes hot auth logs on this node & neighbors." },
    overclock: { id: "overclock", name: "OVERCLOCK", color: BASE_COLORS.cyan, key: "R", desc: "+65% breach & exfil speed on this node and connected hops." },
  };

  class GhostEngine {
    constructor() {
      this.audio = new window.GhostAudio();
      this.profile = this.loadProfile();
      this.canvas = document.getElementById("tactical-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.fftCanvas = document.getElementById("fft-canvas");
      this.fftCtx = this.fftCanvas ? this.fftCanvas.getContext("2d") : null;
      this.iceCanvas = document.getElementById("ice-canvas");
      this.iceCtx = this.iceCanvas ? this.iceCanvas.getContext("2d") : null;

      this.view = "hub";
      this.hubTab = "contracts";
      this.mobileDeckTab = "actions";
      this.op = null;
      this.selectedNodeId = null;
      this.hoverNodeId = null;
      this.crtEnabled = true;

      // Online Daily & Leaderboard state (graceful offline fallback)
      this.dailyInfo = this.computeLocalDaily();
      this.boardData = { online: false, leaderboard: [], ticker: [], total_clears: 0 };

      // Visual FX state
      this.particles = [];
      this.ripples = [];
      this.packets = [];
      this.popups = [];
      this.shards = []; // Exfil shards rocketing to top bounce chain
      this.empWave = null; // Expanding hex-lattice EMP shockwave
      this.shake = 0;
      this.glitch = 0;
      this.time = 0;
      this.lastTs = performance.now();
      this.canvasW = 900;
      this.canvasH = 560;
      this.accentColor = BASE_COLORS.cyan;

      // Clutch ICE-Breaker mini-game state
      this.iceGame = null;

      this.applyTheme(this.profile.theme || "cyan");
      const crestSlot = document.getElementById("brand-crest-slot");
      if (crestSlot && window.GHOST_VECTORS) crestSlot.innerHTML = window.GHOST_VECTORS.brandCrest;

      this.bindUI();
      if (window.AndroidHaptics) {
        this.audio.init();
      }
      this.resizeCanvas();
      window.addEventListener("resize", () => this.resizeCanvas());
      this.renderHub();
      this.fetchLeaderboard();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    computeLocalDaily() {
      const d = new Date();
      const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
      let h = 2166136261;
      for (const ch of "GHOSTWIRE_DAILY_" + ymd) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
      }
      const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
      return {
        date_utc: `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`,
        op_id: "daily_" + ymd,
        seed: `BF-${hex.slice(0, 4)}-${hex.slice(4, 8)}`,
        seed_hex: hex,
        tier: 3,
      };
    }

    // ── Persistence (migrates v1/v2 saves cleanly!) ──────────────────────────
    loadProfile() {
      const def = {
        handle: "GHOST01",
        credits: 300,
        heat: 0,
        completedOps: [],
        unlockedDossiers: [],
        endlessTier: 1,
        burnedRelays: [],
        selectedRelays: ["reykjavik", "zurich", "osaka"],
        consumables: { emp_spike: 1, ghost_clone: 1, zero_inject: 1 },
        ownedMods: ["stock"],
        equippedMod: "stock",
        theme: "cyan",
        upgrades: { deckRam: 0, zeroDay: 0, ghostScrubber: 0, exfilPipe: 0, chaffSuite: 0 },
        stats: { opsWon: 0, ghostRuns: 0, relaysBurned: 0, totalCredits: 300 },
      };
      try {
        let raw = localStorage.getItem(SAVE_KEY);
        if (!raw) {
          for (const k of LEGACY_KEYS) {
            raw = localStorage.getItem(k);
            if (raw) break;
          }
        }
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        return {
          ...def,
          ...parsed,
          upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
          consumables: { ...def.consumables, ...(parsed.consumables || {}) },
          stats: { ...def.stats, ...(parsed.stats || {}) },
        };
      } catch {
        return def;
      }
    }

    saveProfile() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.profile));
      } catch {}
    }

    resetProfile() {
      localStorage.removeItem(SAVE_KEY);
      for (const k of LEGACY_KEYS) localStorage.removeItem(k);
      this.profile = this.loadProfile();
      this.applyTheme("cyan");
      this.renderHub();
    }

    applyTheme(themeId) {
      const th = window.GHOST_DATA.themes.find((t) => t.id === themeId) || window.GHOST_DATA.themes[0];
      this.profile.theme = th.id;
      this.accentColor = th.accent;
      document.documentElement.style.setProperty("--cyan", th.accent);
      document.documentElement.style.setProperty("--border", th.accentSoft);
      this.saveProfile();
    }

    getMaxAgents() {
      return 2 + (this.profile.upgrades.deckRam || 0);
    }

    getRelayStats(relayIds) {
      let traceBonus = 0, noiseMod = 0, exfilMod = 0;
      for (const id of relayIds) {
        const r = window.GHOST_DATA.relays.find((x) => x.id === id);
        if (!r) continue;
        traceBonus += r.traceBonus;
        noiseMod += r.noiseMod;
        exfilMod += r.exfilMod;
      }
      return { traceMult: 1 + traceBonus, noiseMult: Math.max(0.45, 1 + noiseMod), exfilMult: 1 + exfilMod };
    }

    // ── Hardened Online Daily Seed & Leaderboard Sync ────────────────────────
    async fetchLeaderboard(opFilter = null) {
      try {
        const sel = document.getElementById("board-op-filter");
        const filterVal = opFilter || (sel ? sel.value : "daily");
        const qOp = filterVal === "daily" ? "" : `&op_id=${encodeURIComponent(filterVal)}`;
        const r = await fetch(`${API_URL}?action=daily${qOp}`, { cache: "no-store" });
        if (!r.ok) throw new Error("http_" + r.status);
        const j = await r.json();
        if (j.ok) {
          if (j.daily) this.dailyInfo = j.daily;
          this.boardData = { online: true, leaderboard: j.leaderboard || [], ticker: j.ticker || [], total_clears: j.total_clears || 0 };
          this.renderDailyAndBoard();
          return;
        }
      } catch {
        this.boardData.online = false;
      }
      this.renderDailyAndBoard();
    }

    async requestRunToken(opId) {
      if (!opId || opId === "op00") return null;
      try {
        const r = await fetch(`${API_URL}?action=start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ op_id: opId }),
        });
        if (!r.ok) return null;
        const j = await r.json();
        return j.ok ? j.token : null;
      } catch {
        return null;
      }
    }

    async submitVerifiedScore(payload) {
      if (!payload.token) return null;
      try {
        const r = await fetch(`${API_URL}?action=submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const j = await r.json();
        return j.ok ? j : null;
      } catch {
        return null;
      }
    }

    // ── UI Bindings ──────────────────────────────────────────────────────────
    bindUI() {
      const splash = document.getElementById("screen-splash");
      const dismissSplash = (launchDrill = false) => {
        if (!splash || splash.classList.contains("exiting")) return;
        this.audio.jackInSwell();
        splash.classList.add("exiting");
        setTimeout(() => {
          splash.classList.add("hidden");
          if (launchDrill) {
            const tut = window.GHOST_DATA.contracts.find((c) => c.isTutorial);
            if (tut) this.startOp(JSON.parse(JSON.stringify(tut)));
          }
        }, 380);
      };
      const btnJackIn = document.getElementById("btn-jack-in");
      if (btnJackIn) btnJackIn.addEventListener("click", () => dismissSplash(false));
      const btnSplashDrill = document.getElementById("btn-splash-drill");
      if (btnSplashDrill) btnSplashDrill.addEventListener("click", () => dismissSplash(true));

      document.getElementById("btn-mute").addEventListener("click", () => {
        this.audio.init();
        const muted = this.audio.toggleMute();
        document.getElementById("btn-mute").textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
        document.getElementById("btn-mute").classList.toggle("muted", muted);
      });

      const btnOst = document.getElementById("btn-ost");
      if (btnOst) {
        btnOst.addEventListener("click", () => {
          this.audio.init();
          const mode = this.audio.toggleOstMode();
          btnOst.textContent = mode === "yue2" ? "OST: YUE2" : "OST: SYNTH";
        });
      }

      document.getElementById("btn-crt").addEventListener("click", () => {
        this.audio.click();
        this.crtEnabled = !this.crtEnabled;
        document.body.classList.toggle("crt-off", !this.crtEnabled);
        document.getElementById("btn-crt").textContent = this.crtEnabled ? "CRT: ON" : "CRT: OFF";
      });

      document.getElementById("btn-hub-return").addEventListener("click", () => {
        this.audio.click();
        if (this.view === "op" && this.op && !this.op.ended) this.jackOut(true);
        else this.showHub();
      });

      document.querySelectorAll(".hub-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.click();
          this.hubTab = btn.dataset.tab;
          this.updateHubTabs();
          if (this.hubTab === "board") this.fetchLeaderboard();
        });
      });

      document.querySelectorAll(".deck-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.click();
          this.mobileDeckTab = btn.dataset.dtab;
          this.updateMobileDeckTabs();
        });
      });

      document.getElementById("btn-burn-relay").addEventListener("click", () => this.burnOuterRelay());
      document.getElementById("btn-jack-out").addEventListener("click", () => this.jackOut(false));
      document.getElementById("btn-map-extract").addEventListener("click", () => this.jackOut(false));

      // Custom Share Seed launcher
      document.getElementById("btn-launch-seed").addEventListener("click", () => {
        const raw = document.getElementById("seed-input").value.trim().toUpperCase();
        const tier = parseInt(document.getElementById("seed-tier").value, 10) || 3;
        const seed = raw.length >= 4 ? raw : null;
        this.audio.init();
        this.audio.breachStart();
        this.startOp(window.GHOST_DATA.generateEndless(tier, seed));
      });

      // Handle & Board controls
      const handleInput = document.getElementById("handle-input");
      if (handleInput) handleInput.value = this.profile.handle || "GHOST01";
      document.getElementById("btn-save-handle").addEventListener("click", () => {
        const clean = (handleInput.value || "").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 12);
        if (clean.length >= 3) {
          this.profile.handle = clean;
          handleInput.value = clean;
          this.saveProfile();
          this.audio.breachSuccess();
          this.renderDailyAndBoard();
        }
      });
      document.getElementById("board-op-filter").addEventListener("change", () => this.fetchLeaderboard());
      document.getElementById("btn-refresh-board").addEventListener("click", () => {
        this.audio.click();
        this.fetchLeaderboard();
      });

      // ICE-Breaker modal buttons
      document.getElementById("btn-ice-strike").addEventListener("click", () => this.strikeIceRing());
      document.getElementById("btn-ice-cancel").addEventListener("click", () => this.closeIceModal());

      // Terminal form
      const termForm = document.getElementById("term-form");
      const termInput = document.getElementById("term-input");
      termForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const cmd = termInput.value.trim();
        termInput.value = "";
        if (cmd) this.execTerminalCommand(cmd);
      });

      // Canvas pointer interaction
      const getPos = (evt) => {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
        const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
        return {
          x: ((clientX - rect.left) / rect.width) * this.canvasW,
          y: ((clientY - rect.top) / rect.height) * this.canvasH,
        };
      };

      this.canvas.addEventListener("mousemove", (e) => {
        if (this.view !== "op" || !this.op) return;
        const p = getPos(e);
        const hit = this.hitTestNode(p.x, p.y);
        this.hoverNodeId = hit ? hit.id : null;
        this.canvas.style.cursor = hit ? "pointer" : "crosshair";
      });

      this.canvas.addEventListener("click", (e) => {
        if (this.view !== "op" || !this.op) return;
        this.audio.init();
        const p = getPos(e);
        const hit = this.hitTestNode(p.x, p.y);
        if (hit) this.selectNode(hit.id);
      });

      // Global hotkeys
      window.addEventListener("keydown", (e) => {
        if (this.iceGame) {
          if (e.code === "Space" || e.key === "Enter") {
            e.preventDefault();
            this.strikeIceRing();
          } else if (e.key === "Escape") {
            this.closeIceModal();
          }
          return;
        }
        if (this.view !== "op" || !this.op || this.op.ended) return;
        if (document.activeElement && document.activeElement.id === "term-input") return;
        const k = e.key.toLowerCase();
        if (k === "1") this.triggerNodeAction("recon");
        else if (k === "2") this.triggerNodeAction("stealth_breach");
        else if (k === "3") this.triggerNodeAction("burst_breach");
        else if (k === "4") this.triggerNodeAction("scrub");
        else if (k === "5") this.triggerNodeAction("drip_exfil");
        else if (k === "6") this.triggerNodeAction("rip_exfil");
        else if (k === "q") this.deployAgent("siphon");
        else if (k === "w") this.deployAgent("chaff");
        else if (k === "e") this.deployAgent("scrubber");
        else if (k === "r") this.deployAgent("overclock");
        else if (k === "d") this.recallAgentFromSelected();
        else if (k === "z") this.useConsumable("emp_spike");
        else if (k === "c") this.useConsumable("ghost_clone");
        else if (k === "v") this.useConsumable("zero_inject");
        else if (e.key === "F1") { e.preventDefault(); this.callCrew("kraken"); }
        else if (e.key === "F2") { e.preventDefault(); this.callCrew("zeromint"); }
        else if (e.key === "F3") { e.preventDefault(); this.callCrew("phantomix"); }
        else if (k === "b") this.burnOuterRelay();
        else if (k === "x") this.jackOut(false);
        else if (k === "/") {
          e.preventDefault();
          this.mobileDeckTab = "log";
          this.updateMobileDeckTabs();
          termInput.focus();
        }
      });

      document.getElementById("btn-debrief-continue").addEventListener("click", () => {
        this.audio.click();
        this.showHub();
      });

      document.getElementById("btn-reset-save").addEventListener("click", () => {
        if (confirm("Wipe campaign progress, credits, dossiers, and upgrades?")) {
          this.audio.click();
          this.resetProfile();
        }
      });
    }

    updateHubTabs() {
      document.querySelectorAll(".hub-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === this.hubTab));
      document.querySelectorAll(".hub-pane").forEach((p) => p.classList.toggle("active-pane", p.dataset.pane === this.hubTab));
    }

    updateMobileDeckTabs() {
      document.querySelectorAll(".deck-tab").forEach((b) => b.classList.toggle("active", b.dataset.dtab === this.mobileDeckTab));
      document.querySelectorAll(".deck-pane").forEach((p) => p.classList.toggle("active-dpane", p.dataset.dpane === this.mobileDeckTab));
    }

    resizeCanvas() {
      const wrap = document.getElementById("canvas-wrap");
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvasW = Math.max(300, Math.floor(rect.width));
      this.canvasH = Math.max(260, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.canvasW * dpr);
      this.canvas.height = Math.floor(this.canvasH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // ── Command Hub ──────────────────────────────────────────────────────────
    showHub() {
      this.closeIceModal();
      this.view = "hub";
      this.op = null;
      this.audio.setTension(0);
      this.audio.setMood("hub");
      document.getElementById("screen-hub").classList.remove("hidden");
      document.getElementById("screen-op").classList.add("hidden");
      document.getElementById("screen-debrief").classList.add("hidden");
      document.getElementById("btn-hub-return").classList.add("hidden");
      this.renderHub();
      this.fetchLeaderboard();
    }

    renderDailyAndBoard() {
      const d = this.dailyInfo;
      const dBox = document.getElementById("daily-banner");
      if (dBox && d) {
        dBox.innerHTML = `
          <div class="daily-left">
            <div class="daily-title">★ DAILY BLACK-BAG CHALLENGE · ${d.seed} (${d.date_utc})</div>
            <div class="daily-sub">Global deterministic TIER ${d.tier} fortress · Same topology worldwide · ${
              this.boardData.online ? `${this.boardData.total_clears} verified clears logged` : "Offline local seed ready"
            }</div>
          </div>
          <button id="btn-launch-daily" class="btn-launch">RUN DAILY SEED ▸</button>
        `;
        document.getElementById("btn-launch-daily").addEventListener("click", () => {
          this.audio.init();
          this.audio.breachStart();
          this.startOp(window.GHOST_DATA.generateEndless(d.tier, d.seed_hex, d.op_id));
        });
      }

      // Ticker
      const tWrap = document.getElementById("global-ticker");
      const tTxt = document.getElementById("ticker-text");
      if (tWrap && tTxt) {
        if (this.boardData.online && this.boardData.ticker.length > 0) {
          tWrap.classList.remove("hidden");
          const top = this.boardData.ticker.slice(0, 4).map((x) => `${x.handle} cleared ${x.op_code} (${(x.elapsed_ms / 1000).toFixed(1)}s${x.ghost ? " · GHOST" : ""})`);
          tTxt.textContent = top.join("   ///   ");
        } else {
          tWrap.classList.add("hidden");
        }
      }

      // Leaderboard table
      const stEl = document.getElementById("board-status");
      if (stEl) {
        stEl.textContent = this.boardData.online
          ? `ONLINE · blackfish-defended.com (${this.boardData.total_clears} total verified clears)`
          : "OFFLINE MODE · Play locally anytime; scores sync when online";
      }
      const tbl = document.getElementById("leaderboard-table");
      if (!tbl) return;
      if (!this.boardData.online) {
        tbl.innerHTML = `<div class="lb-row"><span class="lb-rank">--</span><span>Offline or unreachable — all contracts &amp; daily seeds remain 100% playable locally!</span><span></span><span></span><span></span></div>`;
        return;
      }
      if (!this.boardData.leaderboard.length) {
        tbl.innerHTML = `<div class="lb-row"><span class="lb-rank">#1</span><span>No clears posted for this op yet — run it now to claim #1!</span><span></span><span></span><span></span></div>`;
        return;
      }
      const rows = [
        `<div class="lb-row head"><span>RANK</span><span>OPERATOR</span><span>SCORE</span><span>TIME</span><span>RATING</span></div>`,
      ];
      this.boardData.leaderboard.forEach((r, idx) => {
        const isMe = r.handle === this.profile.handle;
        rows.push(`
          <div class="lb-row ${isMe ? "me" : ""}">
            <span class="lb-rank">#${idx + 1}</span>
            <span class="lb-handle">${r.handle}</span>
            <span class="cyan">${r.score}</span>
            <span>${(r.elapsed_ms / 1000).toFixed(1)}s</span>
            <span class="${r.ghost ? "emerald" : "muted"}">${r.ghost ? "GHOST" : `BURN:${r.relays_burned}`}</span>
          </div>
        `);
      });
      tbl.innerHTML = rows.join("");
    }

    renderHub() {
      document.getElementById("hud-credits").textContent = `${this.profile.credits} ₡`;
      document.getElementById("hud-heat").textContent = `${Math.round(this.profile.heat)}%`;
      document.getElementById("hud-heat").style.color =
        this.profile.heat >= 60 ? BASE_COLORS.crimson : this.profile.heat >= 30 ? BASE_COLORS.amber : BASE_COLORS.emerald;
      document.getElementById("hud-ram").textContent = `${this.getMaxAgents()} SLOTS`;

      const canAffordAny =
        window.GHOST_DATA.upgrades.some((u) => {
          const l = this.profile.upgrades[u.id] || 0;
          return l < u.maxLevel && this.profile.credits >= u.costs[l];
        }) ||
        window.GHOST_DATA.payloadMods.some((m) => !(this.profile.ownedMods || []).includes(m.id) && this.profile.credits >= m.cost);
      const mDot = document.getElementById("dot-market");
      if (mDot) mDot.classList.toggle("hidden", !canAffordAny);

      const dBadge = document.getElementById("count-dossier");
      if (dBadge) dBadge.textContent = `${(this.profile.unlockedDossiers || []).length}/6`;

      this.profile.selectedRelays = this.profile.selectedRelays.filter((id) => !this.profile.burnedRelays.includes(id));
      if (this.profile.selectedRelays.length === 0) {
        const avail = window.GHOST_DATA.relays.filter((r) => !this.profile.burnedRelays.includes(r.id));
        if (avail.length) this.profile.selectedRelays.push(avail[0].id);
      }

      // Relays
      const relayGrid = document.getElementById("relay-list");
      relayGrid.innerHTML = "";
      for (const r of window.GHOST_DATA.relays) {
        const burned = this.profile.burnedRelays.includes(r.id);
        const active = this.profile.selectedRelays.includes(r.id);
        const card = document.createElement("div");
        card.className = `relay-card ${active ? "active" : ""} ${burned ? "burned" : ""}`;
        card.innerHTML = `
          <div class="relay-top">
            <span class="relay-name">[${r.region}] ${r.name}</span>
            <span class="relay-badge">${burned ? "BURNED" : active ? "ROUTED" : "STANDBY"}</span>
          </div>
          <div class="relay-perk">${r.perk}</div>
          <div class="relay-desc">${r.desc}</div>
          ${burned ? `<button class="btn-mini btn-rebuy">RE-PROVISION (${r.rebuyCost} ₡)</button>` : ""}
        `;
        if (!burned) {
          card.addEventListener("click", () => {
            this.audio.click();
            if (active) {
              if (this.profile.selectedRelays.length > 1) this.profile.selectedRelays = this.profile.selectedRelays.filter((x) => x !== r.id);
            } else if (this.profile.selectedRelays.length < 4) {
              this.profile.selectedRelays.push(r.id);
            }
            this.saveProfile();
            this.renderHub();
          });
        } else {
          card.querySelector(".btn-rebuy").addEventListener("click", (e) => {
            e.stopPropagation();
            if (this.profile.credits < r.rebuyCost) return;
            this.audio.breachSuccess();
            this.profile.credits -= r.rebuyCost;
            this.profile.burnedRelays = this.profile.burnedRelays.filter((x) => x !== r.id);
            if (this.profile.selectedRelays.length < 4) this.profile.selectedRelays.push(r.id);
            this.saveProfile();
            this.renderHub();
          });
        }
        relayGrid.appendChild(card);
      }

      const rs = this.getRelayStats(this.profile.selectedRelays);
      document.getElementById("route-summary").innerHTML = `
        <span>HOPS: <b>${this.profile.selectedRelays.length}/4</b></span>
        <span>TRACE RUNWAY: <b>+${Math.round((rs.traceMult - 1) * 100)}%</b></span>
        <span>SIEM DAMPEN: <b>${Math.round((1 - rs.noiseMult) * 100)}%</b></span>
        <span>EXFIL PIPE: <b>+${Math.round((rs.exfilMult - 1) * 100)}%</b></span>
      `;

      // Contracts
      const contractList = document.getElementById("contract-list");
      contractList.innerHTML = "";
      window.GHOST_DATA.contracts.forEach((c) => {
        const done = this.profile.completedOps.includes(c.id);
        const crestSvg = window.GHOST_VECTORS && window.GHOST_VECTORS.corps[c.id] ? window.GHOST_VECTORS.corps[c.id].svg : "";
        const card = document.createElement("div");
        card.className = `contract-card ${done ? "completed" : ""} ${c.isTutorial ? "tutorial-card" : ""}`;
        card.innerHTML = `
          <div class="contract-head">
            <div class="contract-title-wrap">
              ${crestSvg ? `<div class="corp-crest">${crestSvg}</div>` : ""}
              <div>
                <div class="contract-code">${c.code} ${done ? '<span class="tag-done">CLEARED</span>' : c.isTutorial ? '<span class="tag-tut">START HERE</span>' : ""}</div>
                <div class="contract-corp">${c.corp} · <span class="tag-tier">${c.difficulty}</span></div>
              </div>
            </div>
            <div class="contract-pay">${c.reward} ₡</div>
          </div>
          <p class="contract-brief">${c.brief}</p>
          <div class="contract-twist"><b>INTEL:</b> ${c.twist}</div>
          <div class="contract-foot">
            <span>NODES: ${c.nodes.length} · HUNTERS: ${c.hunters.length}${c.timeLimit ? ` · WIN: ${c.timeLimit}s` : ""}</span>
            <button class="btn-launch">${c.isTutorial ? "RUN DRILL ▸" : "DEPLOY OP ▸"}</button>
          </div>
        `;
        card.querySelector(".btn-launch").addEventListener("click", () => {
          this.audio.init();
          this.audio.breachStart();
          this.startOp(JSON.parse(JSON.stringify(c)));
        });
        contractList.appendChild(card);
      });

      // Procedural Endless Contract
      const endlessCard = document.createElement("div");
      endlessCard.className = "contract-card endless";
      const t = this.profile.endlessTier || 1;
      const endCrest = window.GHOST_VECTORS && window.GHOST_VECTORS.corps.endless ? window.GHOST_VECTORS.corps.endless.svg : "";
      endlessCard.innerHTML = `
        <div class="contract-head">
          <div class="contract-title-wrap">
            ${endCrest ? `<div class="corp-crest">${endCrest}</div>` : ""}
            <div>
              <div class="contract-code">GENESIS // PROCEDURAL BLACK-BAG (TIER ${t})</div>
              <div class="contract-corp">INFINITE SEEDED FORTRESS GENERATOR</div>
            </div>
          </div>
          <div class="contract-pay">${720 + t * 380} ₡</div>
        </div>
        <p class="contract-brief">Generates a unique shareable seed code, randomized honeypots, air-gap gates, and specialist SENTINEL/TRACER Hunters.</p>
        <div class="contract-foot">
          <span>ENDLESS TIER ${t} · SHAREABLE SEED</span>
          <button class="btn-launch btn-endless">GENERATE &amp; DEPLOY ▸</button>
        </div>
      `;
      endlessCard.querySelector(".btn-endless").addEventListener("click", () => {
        this.audio.init();
        this.audio.breachStart();
        this.startOp(window.GHOST_DATA.generateEndless(t));
      });
      contractList.appendChild(endlessCard);

      // Market + 0-Day Payload Crafting Lab
      const marketList = document.getElementById("market-list");
      marketList.innerHTML = `<div class="sub-label">0-DAY PAYLOAD CRAFTING LAB (EQUIP 1 SIGNATURE MOD PER OP)</div>`;
      const modGrid = document.createElement("div");
      modGrid.className = "cons-shop-grid";
      for (const m of window.GHOST_DATA.payloadMods) {
        const owned = (this.profile.ownedMods || ["stock"]).includes(m.id);
        const equipped = (this.profile.equippedMod || "stock") === m.id;
        const canBuy = !owned && this.profile.credits >= m.cost;
        const item = document.createElement("div");
        item.className = `market-card ${equipped ? "maxed" : ""}`;
        item.innerHTML = `
          <div class="market-top">
            <span class="market-name" style="color:${m.color}">${m.name}</span>
            <span class="market-lvl">${equipped ? "EQUIPPED" : owned ? "OWNED" : `${m.cost} ₡`}</span>
          </div>
          <div class="market-desc">${m.desc}</div>
          <button class="btn-buy" ${equipped || (!owned && !canBuy) ? "disabled" : ""}>
            ${equipped ? "ACTIVE ON DECK" : owned ? "EQUIP PAYLOAD" : `FORGE (${m.cost} ₡)`}
          </button>
        `;
        if (!equipped && (owned || canBuy)) {
          item.querySelector(".btn-buy").addEventListener("click", () => {
            if (!owned) {
              this.profile.credits -= m.cost;
              this.profile.ownedMods = [...(this.profile.ownedMods || ["stock"]), m.id];
            }
            this.profile.equippedMod = m.id;
            this.audio.breachSuccess();
            this.saveProfile();
            this.renderHub();
          });
        }
        modGrid.appendChild(item);
      }
      marketList.appendChild(modGrid);

      // Consumables
      const cLab = document.createElement("div");
      cLab.className = "sub-label";
      cLab.textContent = "TACTICAL CONSUMABLES (MAX 3 EACH · USABLE MID-OP)";
      marketList.appendChild(cLab);
      const consGrid = document.createElement("div");
      consGrid.className = "cons-shop-grid";
      for (const c of window.GHOST_DATA.consumables) {
        const qty = this.profile.consumables[c.id] || 0;
        const canBuy = qty < 3 && this.profile.credits >= c.cost;
        const item = document.createElement("div");
        item.className = "market-card";
        item.innerHTML = `
          <div class="market-top">
            <span class="market-name" style="color:${c.color}">[${c.key}] ${c.name}</span>
            <span class="market-lvl">OWNED ${qty}/3</span>
          </div>
          <div class="market-desc">${c.desc}</div>
          <button class="btn-buy" ${canBuy ? "" : "disabled"}>
            ${qty >= 3 ? "STOCK FULL" : `BUY +1 (${c.cost} ₡)`}
          </button>
        `;
        if (canBuy) {
          item.querySelector(".btn-buy").addEventListener("click", () => {
            this.audio.breachSuccess();
            this.profile.credits -= c.cost;
            this.profile.consumables[c.id] = qty + 1;
            this.saveProfile();
            this.renderHub();
          });
        }
        consGrid.appendChild(item);
      }
      marketList.appendChild(consGrid);

      // Permanent Hardware Upgrades
      const upgLabel = document.createElement("div");
      upgLabel.className = "sub-label";
      upgLabel.textContent = "PERMANENT DECK HARDWARE UPGRADES";
      marketList.appendChild(upgLabel);
      const upgGrid = document.createElement("div");
      upgGrid.className = "cons-shop-grid";
      for (const upg of window.GHOST_DATA.upgrades) {
        const lvl = this.profile.upgrades[upg.id] || 0;
        const maxed = lvl >= upg.maxLevel;
        const cost = maxed ? 0 : upg.costs[lvl];
        const canBuy = !maxed && this.profile.credits >= cost;
        const card = document.createElement("div");
        card.className = `market-card ${maxed ? "maxed" : ""}`;
        card.innerHTML = `
          <div class="market-top">
            <span class="market-name">${upg.name}</span>
            <span class="market-lvl">LVL ${lvl}/${upg.maxLevel}</span>
          </div>
          <div class="market-desc">${upg.desc}</div>
          <button class="btn-buy" ${canBuy ? "" : "disabled"}>
            ${maxed ? "MAXED OUT" : `INSTALL (${cost} ₡)`}
          </button>
        `;
        if (canBuy) {
          card.querySelector(".btn-buy").addEventListener("click", () => {
            this.audio.breachSuccess();
            this.profile.credits -= cost;
            this.profile.upgrades[upg.id] = lvl + 1;
            this.saveProfile();
            this.renderHub();
          });
        }
        upgGrid.appendChild(card);
      }
      // Identity Wash
      const washCost = 260;
      const canWash = this.profile.heat > 0 && this.profile.credits >= washCost;
      const washCard = document.createElement("div");
      washCard.className = "market-card wash";
      washCard.innerHTML = `
        <div class="market-top">
          <span class="market-name">IDENTITY WASH</span>
          <span class="market-lvl">HEAT ${Math.round(this.profile.heat)}%</span>
        </div>
        <div class="market-desc">Scrub corporate watchlists and rotate exit signatures (-40% Global Heat).</div>
        <button class="btn-buy" ${canWash ? "" : "disabled"}>
          ${this.profile.heat <= 0 ? "CLEAN RECORD" : `WASH HEAT (${washCost} ₡)`}
        </button>
      `;
      if (canWash) {
        washCard.querySelector(".btn-buy").addEventListener("click", () => {
          this.audio.scrubDone();
          this.profile.credits -= washCost;
          this.profile.heat = Math.max(0, this.profile.heat - 40);
          this.saveProfile();
          this.renderHub();
        });
      }
      upgGrid.appendChild(washCard);
      marketList.appendChild(upgGrid);

      // Dossier, Themes & Apex Vector Lab
      const dossierList = document.getElementById("dossier-list");
      dossierList.innerHTML = "";

      const themeBox = document.createElement("div");
      themeBox.className = "theme-strip";
      themeBox.innerHTML = `<div class="sub-label">UNLOCKABLE OLED DECK THEMES</div><div class="theme-grid"></div>`;
      const tGrid = themeBox.querySelector(".theme-grid");
      for (const th of window.GHOST_DATA.themes) {
        const unlocked = th.reqCheck(this.profile);
        const active = this.profile.theme === th.id;
        const b = document.createElement("button");
        b.className = `theme-btn ${active ? "active" : ""}`;
        b.disabled = !unlocked;
        b.style.setProperty("--th-col", th.accent);
        b.innerHTML = `<b>${th.name}</b><small>${active ? "EQUIPPED" : unlocked ? "CLICK TO EQUIP" : th.reqText}</small>`;
        if (unlocked) {
          b.addEventListener("click", () => {
            this.audio.click();
            this.applyTheme(th.id);
            this.renderHub();
          });
        }
        tGrid.appendChild(b);
      }
      dossierList.appendChild(themeBox);

      const statBox = document.createElement("div");
      statBox.className = "dossier-stats";
      statBox.innerHTML = `
        <span>OPS CLEARED: <b>${this.profile.stats.opsWon}</b></span>
        <span>GHOST MEDALS: <b>${this.profile.stats.ghostRuns}</b></span>
        <span>RELAYS BURNED: <b>${this.profile.stats.relaysBurned}</b></span>
        <span>LIFETIME PAY: <b>${this.profile.stats.totalCredits} ₡</b></span>
      `;
      dossierList.appendChild(statBox);

      const dHead = document.createElement("div");
      dHead.className = "sub-label";
      dHead.textContent = "MERIDIAN CONSPIRACY — EXTRACTED INTEL FILES";
      dossierList.appendChild(dHead);

      for (const c of window.GHOST_DATA.contracts) {
        if (!c.dossier) continue;
        const unlocked = (this.profile.unlockedDossiers || []).includes(c.id);
        const card = document.createElement("div");
        card.className = `dossier-card ${unlocked ? "unlocked" : "locked"}`;
        card.innerHTML = unlocked
          ? `<div class="dos-top"><span>${c.dossier.title}</span><span class="dos-cls">${c.dossier.classification}</span></div><p class="dos-body">${c.dossier.body}</p>`
          : `<div class="dos-top"><span>[ENCRYPTED] ${c.code}</span><span class="dos-cls">CLEAR CONTRACT TO DECRYPT</span></div>`;
        dossierList.appendChild(card);
      }

      if (window.GHOST_VECTORS) {
        const vecHead = document.createElement("div");
        vecHead.className = "sub-label";
        vecHead.textContent = "BLACKFISH // APEX THREAT HUNTER — HAND-CODED SVG VECTOR SUITE";
        dossierList.appendChild(vecHead);
        const showcase = document.createElement("div");
        showcase.className = "svg-showcase";
        const tiles = Object.values(window.GHOST_VECTORS.corps)
          .map((c) => `<div class="crest-tile"><div class="ct-svg">${c.svg}</div><div>${c.name.split(" ")[0]}</div></div>`)
          .join("");
        showcase.innerHTML = `<div class="pelican-frame">${window.GHOST_VECTORS.apexHunter}</div><div class="crest-gallery">${tiles}</div>`;
        dossierList.appendChild(showcase);
      }

      this.renderDailyAndBoard();
      this.updateHubTabs();
    }

    // ── Start Operation ──────────────────────────────────────────────────────
    startOp(contract) {
      this.closeIceModal();
      this.view = "op";
      this.mobileDeckTab = "actions";
      document.getElementById("screen-hub").classList.add("hidden");
      document.getElementById("screen-debrief").classList.add("hidden");
      document.getElementById("screen-op").classList.remove("hidden");
      document.getElementById("btn-hub-return").classList.remove("hidden");
      document.getElementById("extract-cta-bar").classList.add("hidden");
      this.updateMobileDeckTabs();
      this.resizeCanvas();

      const relayIds = [...this.profile.selectedRelays];
      const relayStats = this.getRelayStats(relayIds);
      const heatFactor = contract.isTutorial ? 1 : 1 + (this.profile.heat || 0) * 0.004;

      const nodes = contract.nodes.map((n) => ({
        ...n,
        reconned: !!n.entry,
        owned: false,
        logHeat: 0,
        exfilProgress: 0,
        exfilDone: false,
        siphonedBonus: false,
        task: null,
        agents: [],
      }));

      const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
      const adj = Object.fromEntries(nodes.map((n) => [n.id, []]));
      for (const [a, b] of contract.edges) {
        if (adj[a] && adj[b]) { adj[a].push(b); adj[b].push(a); }
      }

      const hunters = contract.hunters.map((h) => ({
        id: h.id,
        role: h.role || "WATCHER",
        patrol: h.patrol,
        patrolIdx: 0,
        fromId: h.start,
        toId: h.patrol[1 % h.patrol.length] || h.start,
        t: 0,
        speed: contract.hunterSpeed * heatFactor * (h.role === "WATCHER" ? 1.08 : 1.0),
        baitedNodeId: null,
        scanCooldown: 0,
        stunTimer: 0,
      }));

      this.op = {
        contract,
        nodes,
        nodeMap,
        adj,
        edges: contract.edges,
        hunters,
        relays: relayIds.map((id) => ({ ...window.GHOST_DATA.relays.find((r) => r.id === id), burned: false })),
        relayStats,
        siem: 0,
        traceActive: false,
        traceMax: contract.traceBase * relayStats.traceMult,
        traceLeft: contract.traceBase * relayStats.traceMult,
        timeLimit: contract.timeLimit || 0,
        timeLeft: contract.timeLimit || 0,
        elapsed: 0,
        bonusLoot: 0,
        agentsDeployed: [],
        ended: false,
        relaysBurnedThisOp: [],
        canaryTrips: 0,
        exfilSoundTick: 0,
        empTimer: 0,
        ghostCloneTimer: 0,
        dmzFloodTimer: 0,
        zeroMintCloakTimer: 0,
        crewCooldowns: { kraken: 0, zeromint: 0, phantomix: 0 },
        crewUsedCount: 0,
        mirrorTrapReady: (this.profile.equippedMod || "stock") === "mirror_trap",
        midTwistFired: false,
        extractChimePlayed: false,
        ghostReadyChimePlayed: false,
        runToken: null,
      };

      // Async request verified HMAC run token (gracefully stays null if offline!)
      this.requestRunToken(contract.id).then((tok) => {
        if (this.op && this.op.contract.id === contract.id) this.op.runToken = tok;
      });

      this.particles = [];
      this.ripples = [];
      this.packets = [];
      this.popups = [];
      this.shards = [];
      this.empWave = null;

      document.getElementById("op-title").textContent = contract.code;
      document.getElementById("op-corp").textContent = `${contract.corp} · MOD: ${(this.profile.equippedMod || "stock").toUpperCase()}`;
      document.getElementById("term-log").innerHTML = "";

      this.showComms(contract.handlerIntro || `Link up on ${contract.corp}. Stay cold.`, "cyan", "vex", "VEX // HANDLER");
      this.audio.setTension(0);
      this.audio.setMood("stealth");
      this.log(`LINK ESTABLISHED via ${this.op.relays.map((r) => r.region).join(" → ")}`, "cyan");
      this.log(`OUTSIDE CREW STANDBY: KRAKEN [F1] · ZERO-MINT [F2] · PHANTOM-IX [F3]`, "violet");

      const entry = nodes.find((n) => n.entry) || nodes[0];
      this.selectNode(entry.id);
      this.renderCrewBar();
      this.renderConsumableBar();
      this.updateTutorialBanner();
      this.updateOpHUD();
    }

    showComms(text, mood = "cyan", speaker = "vex", tagLabel = "VEX // HANDLER") {
      const box = document.getElementById("comms-banner");
      const msg = document.getElementById("comms-text");
      const tag = document.getElementById("comms-tag");
      const av = document.getElementById("comms-avatar");
      if (!box || !msg) return;
      box.className = `comms-banner ${mood}`;
      msg.textContent = text;
      if (tag) tag.textContent = tagLabel;
      if (av && window.GHOST_VECTORS && window.GHOST_VECTORS.crewAvatars) {
        av.innerHTML = window.GHOST_VECTORS.crewAvatars[speaker] || window.GHOST_VECTORS.crewAvatars.vex;
      }
      this.audio.commsChirp();
    }

    // ── Outside Crew Auto-Teammates (KRAKEN / ZERO-MINT / PHANTOM-IX) ────────
    renderCrewBar() {
      const bar = document.getElementById("crew-bar");
      if (!bar || !this.op) return;
      bar.innerHTML = "";
      for (const c of window.GHOST_DATA.crew) {
        const cd = Math.ceil(this.op.crewCooldowns[c.id] || 0);
        const b = document.createElement("button");
        b.className = "crew-btn";
        b.style.setProperty("--cr-col", c.color);
        b.disabled = cd > 0 || this.op.ended;
        b.title = c.desc;
        const av = window.GHOST_VECTORS && window.GHOST_VECTORS.crewAvatars[c.id] ? window.GHOST_VECTORS.crewAvatars[c.id] : "";
        b.innerHTML = `
          <span class="crew-ico">${av}</span>
          <span class="crew-txt">
            <b>[${c.key}] ${c.name}</b>
            <small>${cd > 0 ? `COOLDOWN ${cd}s` : c.short}</small>
          </span>
        `;
        if (cd <= 0 && !this.op.ended) b.addEventListener("click", () => this.callCrew(c.id));
        bar.appendChild(b);
      }
    }

    callCrew(crewId) {
      if (!this.op || this.op.ended) return;
      const crew = window.GHOST_DATA.crew.find((x) => x.id === crewId);
      if (!crew) return;
      if ((this.op.crewCooldowns[crewId] || 0) > 0) return;

      this.op.crewCooldowns[crewId] = crew.cooldown;
      this.op.crewUsedCount++;
      this.audio.crewCall();

      if (crewId === "kraken") {
        // Massive DMZ Traffic Flood pulling ALL SOC Hunters back to DMZ-EDGE for 9s!
        const dmz = this.op.nodes.find((n) => n.entry) || this.op.nodes[0];
        this.op.dmzFloodTimer = 9.0;
        this.audio.ddosRoar();
        this.shake = 10;
        this.glitch = 0.22;
        for (const h of this.op.hunters) {
          h.baitedNodeId = dmz.id;
          h.toId = this.nextHopToward(h.fromId, dmz.id);
        }
        this.spawnRipple(dmz, BASE_COLORS.crimson, 125);
        this.spawnBurst(dmz, BASE_COLORS.crimson, 30);
        this.spawnPopup(dmz, "KRAKEN 1.4Tbps FLOOD!", BASE_COLORS.crimson);
        this.showComms(crew.callLine, "crimson", "kraken", "KRAKEN // FLOOD CREW");
        this.log("CREW SUPPORT [KRAKEN]: DMZ edge flooded — ALL SOC Hunters diverted for 9s!", "crimson");
      } else if (crewId === "zeromint") {
        // External Wingman auto-RECONs up to 2 unscanned nodes + 10s -40% SIEM cloak!
        this.op.zeroMintCloakTimer = 10.0;
        const blind = this.op.nodes.filter((n) => !n.reconned);
        const picked = blind.slice(0, 2);
        for (const n of picked) {
          n.reconned = true;
          this.spawnRipple(n, n.type === "HONEYPOT" ? BASE_COLORS.crimson : BASE_COLORS.emerald, 68);
          this.spawnPopup(n, n.type === "HONEYPOT" ? "CANARY EXPOSED!" : "WINGMAN RECON", n.type === "HONEYPOT" ? BASE_COLORS.crimson : BASE_COLORS.emerald);
        }
        this.showComms(crew.callLine, "emerald", "zeromint", "ZERO-MINT // WINGMAN");
        this.log(`CREW SUPPORT [ZERO-MINT]: Reconned ${picked.map((x) => x.label).join(", ") || "perimeter"} + SIEM -40% (10s)!`, "emerald");
      } else if (crewId === "phantomix") {
        // Emergency BGP Detour: cools SIEM -28% OR stalls Active Trace +8.0s without burning a relay!
        if (this.op.traceActive) {
          this.op.traceLeft = Math.min(this.op.traceMax, this.op.traceLeft + 8.0);
          this.log("CREW SUPPORT [PHANTOM-IX]: Emergency BGP detour stalled Active Trace +8.0s (0 relays burned)!", "violet");
        } else {
          this.op.siem = Math.max(0, this.op.siem - 28);
          if (this.op.siem < 35) this.audio.setTension(0);
          this.log("CREW SUPPORT [PHANTOM-IX]: Rotated BGP egress — SIEM dropped -28%!", "violet");
        }
        const focus = this.op.nodeMap[this.selectedNodeId] || this.op.nodes[0];
        this.spawnRipple(focus, BASE_COLORS.violet, 92);
        this.spawnPopup(focus, this.op.traceActive ? "+8.0s BGP DETOUR!" : "-28% SIEM COOLED", BASE_COLORS.violet);
        this.showComms(crew.callLine, "cyan", "phantomix", "PHANTOM-IX // BGP FIXER");
      }
      this.renderCrewBar();
      this.renderNodeInspector();
    }

    // ── Clutch Skill-Based ICE-Breaker Mini-Game (Spinning Hex Lock) ─────────
    openIceBreaker(node) {
      if (!node || !node.task || node.task.type !== "breach") return;
      this.audio.click();
      const targetAngle = Math.random() * Math.PI * 2;
      this.iceGame = {
        nodeId: node.id,
        angle: 0,
        speed: 2.7 + node.sec * 0.55,
        targetAngle,
        gateWidth: Math.max(0.46, 0.78 - node.sec * 0.08),
        hits: 0,
        needed: 3,
        flash: 0,
        flashCol: BASE_COLORS.emerald,
      };
      document.getElementById("ice-title").textContent = `⚡ CRACK ICE // ${node.label}`;
      document.getElementById("ice-hits").textContent = `LOCKS: 0/3`;
      document.getElementById("ice-modal").classList.remove("hidden");
    }

    closeIceModal() {
      this.iceGame = null;
      const m = document.getElementById("ice-modal");
      if (m) m.classList.add("hidden");
    }

    strikeIceRing() {
      if (!this.iceGame || !this.op || this.op.ended) return;
      const g = this.iceGame;
      const node = this.op.nodeMap[g.nodeId];
      if (!node || !node.task || node.task.type !== "breach") {
        this.closeIceModal();
        return;
      }
      // Compute minimal angular distance between cursor and target gate
      let diff = Math.atan2(Math.sin(g.angle - g.targetAngle), Math.cos(g.angle - g.targetAngle));
      if (Math.abs(diff) <= g.gateWidth / 2) {
        g.hits++;
        g.flash = 0.25;
        g.flashCol = BASE_COLORS.emerald;
        this.audio.iceHit();
        document.getElementById("ice-hits").textContent = `LOCKS: ${g.hits}/${g.needed}`;
        if (g.hits >= g.needed) {
          // INSTANT ZERO-NOISE CRACK!
          this.audio.iceCrack();
          node.task.progress = node.task.duration;
          node.task.logGain = Math.round((node.task.logGain || 24) * 0.4); // stealth bonus!
          this.spawnPopup(node, "ICE CRACKED!!", BASE_COLORS.cyan);
          this.log(`ICE-BREAKER PERFECT 3/3 on ${node.label} — Instant stealth compromise!`, "cyan");
          this.closeIceModal();
        } else {
          // Reverse spin & pick new gate angle for next lock!
          g.speed = -g.speed * 1.12;
          g.targetAngle = (g.targetAngle + Math.PI * (0.7 + Math.random() * 0.6)) % (Math.PI * 2);
        }
      } else {
        g.flash = 0.28;
        g.flashCol = BASE_COLORS.crimson;
        this.audio.iceMiss();
        this.shake = 6;
        this.addSiem(10);
        this.log(`ICE-BREAKER MISS on ${node.label} (+10 SIEM)!`, "amber");
      }
    }

    renderIceModal(dt) {
      if (!this.iceGame || !this.iceCtx) return;
      const g = this.iceGame;
      g.angle = (g.angle + g.speed * dt + Math.PI * 2) % (Math.PI * 2);
      if (g.flash > 0) g.flash = Math.max(0, g.flash - dt);

      const ctx = this.iceCtx;
      const cx = 120, cy = 120, r = 86;
      ctx.clearRect(0, 0, 240, 240);

      // Background hex ring
      ctx.strokeStyle = "rgba(0, 240, 255, 0.16)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Target sweet-spot gate arc
      ctx.strokeStyle = g.flash > 0 ? g.flashCol : BASE_COLORS.emerald;
      ctx.shadowColor = g.flash > 0 ? g.flashCol : BASE_COLORS.emerald;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, r, g.targetAngle - g.gateWidth / 2, g.targetAngle + g.gateWidth / 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Rotating cyan scanner cursor
      const sx = cx + Math.cos(g.angle) * r;
      const sy = cy + Math.sin(g.angle) * r;
      ctx.strokeStyle = "#ffffff";
      ctx.shadowColor = BASE_COLORS.cyan;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(g.angle) * (r - 18), cy + Math.sin(g.angle) * (r - 18));
      ctx.lineTo(cx + Math.cos(g.angle) * (r + 16), cy + Math.sin(g.angle) * (r + 16));
      ctx.stroke();
      ctx.fillStyle = BASE_COLORS.cyan;
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Center hit counter
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 26px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${g.hits}/${g.needed}`, cx, cy);
    }

    // ── Interactive OP 00 Tutorial Guide ─────────────────────────────────────
    getTutorialGoal() {
      if (!this.op || !this.op.contract.isTutorial) return null;
      const nm = this.op.nodeMap;
      if (!nm.dmz.owned) return { nodeId: "dmz", text: "DRILL 1/6: Tap RANGE-DMZ → press [2] STEALTH BREACH to gain entry." };
      if (!nm.can.reconned) return { nodeId: "can", text: "DRILL 2/6: Tap DECOY-DB → press [1] RECON first! Never breach blind." };
      if (!nm.jmp.owned) return { nodeId: "jmp", text: "DRILL 3/6: DECOY-DB is a Canary! Now tap PIVOT-BOX and BREACH it (or test ⚡ CRACK ICE!)." };
      if (this.op.agentsDeployed.length === 0) return { nodeId: "jmp", text: "DRILL 4/6: Open SWARMS → deploy a [E] SCRUBBER or [Q] SIPHON agent on PIVOT-BOX!" };
      if (!nm.core.owned) return { nodeId: "core", text: "DRILL 5/6: Tap TEST-VAULT → BREACH it, then run [5] DRIP EXFIL (or [6] FULL-RIP)." };
      if (!nm.core.exfilDone) return { nodeId: "core", text: "DRILL 5/6: Run [5] DRIP EXFIL or [6] FULL-RIP on TEST-VAULT until 100%!" };
      return { nodeId: null, text: "DRILL 6/6: Vault secured! Tap the big glowing [▶ EXTRACT & VANISH] button right on the map!" };
    }

    updateTutorialBanner() {
      const goal = this.getTutorialGoal();
      if (!goal) return;
      const box = document.getElementById("comms-banner");
      const msg = document.getElementById("comms-text");
      if (box && msg && msg.textContent !== goal.text) {
        box.className = "comms-banner amber";
        msg.textContent = goal.text;
      }
    }

    // ── Consumables ──────────────────────────────────────────────────────────
    renderConsumableBar() {
      const bar = document.getElementById("consumable-bar");
      if (!bar || !this.op) return;
      bar.innerHTML = "";
      for (const c of window.GHOST_DATA.consumables) {
        const qty = this.profile.consumables[c.id] || 0;
        const b = document.createElement("button");
        b.className = "cons-btn";
        b.style.setProperty("--c-col", c.color);
        b.disabled = qty <= 0 || this.op.ended;
        b.title = c.desc;
        b.innerHTML = `<span>[${c.key}] ${c.name}</span><b>x${qty}</b>`;
        b.addEventListener("click", () => this.useConsumable(c.id));
        bar.appendChild(b);
      }
    }

    useConsumable(id) {
      if (!this.op || this.op.ended) return;
      const qty = this.profile.consumables[id] || 0;
      if (qty <= 0) {
        this.log(`Out of ${id.toUpperCase()} — restock in Black Market.`, "amber");
        return;
      }
      if (id === "emp_spike") {
        this.profile.consumables[id] = qty - 1;
        this.op.empTimer = 6.5;
        this.empWave = { r: 10, maxR: Math.max(this.canvasW, this.canvasH) * 0.8, alpha: 1.0 };
        this.audio.empBlast();
        this.shake = 12;
        this.glitch = 0.25;
        for (const h of this.op.hunters) {
          const hn = this.op.nodeMap[h.fromId];
          if (hn) {
            this.spawnRipple(hn, BASE_COLORS.cyan, 86);
            this.spawnPopup(hn, "EMP FROZEN 6.5s!", BASE_COLORS.cyan);
          }
        }
        this.log("EMP SPIKE DETONATED — Hex-lattice pulse froze all SOC Hunters (6.5s)!", "cyan");
        this.showComms("Nice EMP! Every Hunter on the grid is locked solid for 6.5 seconds — move!", "cyan", "vex", "VEX // HANDLER");
      } else if (id === "ghost_clone") {
        this.profile.consumables[id] = qty - 1;
        this.op.ghostCloneTimer = 12.0;
        this.audio.cloakShimmer();
        for (const n of this.op.nodes) {
          if (n.owned) {
            this.spawnRipple(n, BASE_COLORS.emerald, 52);
            this.spawnPopup(n, "CLOAKED 12s", BASE_COLORS.emerald);
          }
        }
        this.log("GHOST CLONE ACTIVE — Hot logs masked across your entire chain for 12s!", "emerald");
      } else if (id === "zero_inject") {
        const n = this.op.nodeMap[this.selectedNodeId];
        if (!n || !n.task) {
          this.log("Select a node with an active task before firing 0-DAY INJECT!", "amber");
          return;
        }
        this.profile.consumables[id] = qty - 1;
        this.audio.injectSnap();
        if (n.task.type === "exfil") n.exfilProgress = Math.min(n.exfilSize, n.exfilProgress + n.exfilSize * 0.45);
        else n.task.progress = Math.min(n.task.duration, n.task.progress + n.task.duration * 0.48);
        this.spawnBurst(n, BASE_COLORS.amber, 22);
        this.spawnPopup(n, "+45% 0-DAY INJECT!", BASE_COLORS.amber);
        this.log(`0-DAY INJECT slammed ${n.label} forward by +45%!`, "amber");
      }
      this.saveProfile();
      this.renderConsumableBar();
    }

    // ── Node Selection & Action Deck ─────────────────────────────────────────
    selectNode(nodeId) {
      if (!this.op || !this.op.nodeMap[nodeId]) return;
      this.selectedNodeId = nodeId;
      this.audio.click();
      this.renderNodeInspector();
    }

    isNodeReachable(node) {
      if (node.entry || node.owned) return true;
      return this.op.adj[node.id].some((nid) => this.op.nodeMap[nid].owned);
    }

    hasOverclockNear(nodeId) {
      const checkIds = [nodeId, ...(this.op.adj[nodeId] || [])];
      return this.op.agentsDeployed.some((a) => a.type === "overclock" && a.suppressed <= 0 && checkIds.includes(a.nodeId));
    }

    getPivotSource(targetId) {
      const ownedNb = (this.op.adj[targetId] || []).find((id) => this.op.nodeMap[id].owned);
      return ownedNb ? this.op.nodeMap[ownedNb] : null;
    }

    renderNodeInspector() {
      const n = this.op.nodeMap[this.selectedNodeId];
      if (!n) return;
      const reachable = this.isNodeReachable(n);
      const dispType = n.type === "HONEYPOT" && !n.reconned ? "DB" : n.type;

      document.getElementById("insp-name").textContent = n.label;
      const badge = document.getElementById("insp-type");
      badge.textContent = n.locked ? `${dispType} · AIR-GAP LOCKED` : n.type === "HONEYPOT" && n.reconned ? "CANARY HONEYPOT!" : `${dispType} · SEC ${n.sec}`;
      badge.className = `insp-badge ${n.type === "HONEYPOT" && n.reconned ? "danger" : n.locked ? "warn" : n.owned ? "owned" : ""}`;

      const statusBits = [n.owned ? "COMPROMISED" : reachable ? "ADJACENT" : "UNREACHABLE", n.reconned ? "RECONNED" : "UNSCANNED"];
      if (n.logHeat > 0) statusBits.push(`HOT LOGS ${Math.round(n.logHeat)}%`);
      if (n.bonusCredits && !n.siphonedBonus && n.reconned) statusBits.push(`LOOT +${n.bonusCredits}₡`);
      if (n.objective) statusBits.push(n.exfilDone ? "EXFIL COMPLETE" : `VAULT ${Math.round((n.exfilProgress / n.exfilSize) * 100)}%`);
      document.getElementById("insp-meta").textContent = statusBits.join(" · ");

      const box = document.getElementById("action-buttons");
      box.innerHTML = "";
      const busy = !!n.task;

      const addBtn = (hotkey, label, sub, cls, enabled, fn) => {
        const b = document.createElement("button");
        b.className = `act-btn ${cls}`;
        b.disabled = !enabled;
        b.innerHTML = `<span class="act-key">[${hotkey}]</span><span class="act-main">${label}</span><span class="act-sub">${sub}</span>`;
        if (enabled) b.addEventListener("click", fn);
        box.appendChild(b);
      };

      // Clutch ICE-Breaker Skill Boost Button when a Breach is actively running!
      if (n.task && n.task.type === "breach") {
        addBtn("⚡", "CRACK ICE (SKILL BOOST)", "3-hit Hex Lock → instant stealth breach!", "ice-boost", true, () => this.openIceBreaker(n));
      }

      const zdLvl = this.profile.upgrades.zeroDay || 0;
      const stealthDur = Math.max(1.5, (2.1 + n.sec * 1.4) * (1 - zdLvl * 0.16));
      const burstDur = Math.max(0.7, stealthDur * 0.38);

      addBtn("1", "RECON PROBE", n.reconned ? "Scanned" : "1.3s · Low SIEM", "cyan", reachable && !n.reconned && !busy, () => this.triggerNodeAction("recon"));
      addBtn("2", "STEALTH BREACH", n.owned ? "Owned" : n.locked ? "Unlock Gate First" : `${stealthDur.toFixed(1)}s · Quiet`, "emerald", reachable && !n.owned && !n.locked && !busy, () => this.triggerNodeAction("stealth_breach"));
      addBtn("3", "0-DAY BURST", n.owned ? "Owned" : n.locked ? "Locked" : `${burstDur.toFixed(1)}s · HIGH SIEM`, "amber", reachable && !n.owned && !n.locked && !busy, () => this.triggerNodeAction("burst_breach"));
      addBtn("4", "SCRUB LOGS", n.logHeat > 0 ? `Clear ${Math.round(n.logHeat)}% heat` : "Logs clean", "emerald", n.owned && n.logHeat > 0 && !busy, () => this.triggerNodeAction("scrub"));

      if (n.objective) {
        addBtn("5", "DRIP EXFIL", n.exfilDone ? "Done" : "Quiet · Low SIEM", "cyan", n.owned && !n.exfilDone && !busy, () => this.triggerNodeAction("drip_exfil"));
        addBtn("6", "FULL-RIP EXFIL", n.exfilDone ? "Done" : "2.6x FAST · DLP FLARE!", "crimson", n.owned && !n.exfilDone && !busy, () => this.triggerNodeAction("rip_exfil"));
      }

      // Swarm Deployment Deck
      const swarmBox = document.getElementById("swarm-buttons");
      swarmBox.innerHTML = "";
      const freeRam = this.getMaxAgents() - this.op.agentsDeployed.length;
      document.getElementById("swarm-ram-pill").textContent = `RAM ${this.op.agentsDeployed.length}/${this.getMaxAgents()}`;

      for (const ag of Object.values(AGENT_TYPES)) {
        const alreadyHere = this.op.agentsDeployed.some((a) => a.nodeId === n.id && a.type === ag.id);
        const canDeploy = n.owned && freeRam > 0 && !alreadyHere;
        const b = document.createElement("button");
        b.className = `swarm-btn ${alreadyHere ? "active" : ""}`;
        b.style.setProperty("--ag-color", ag.color);
        b.disabled = !canDeploy;
        b.title = ag.desc;
        const agSvg = window.GHOST_VECTORS && window.GHOST_VECTORS.agents[ag.id] ? window.GHOST_VECTORS.agents[ag.id] : "";
        b.innerHTML = `<div class="swarm-top-row">${agSvg ? `<span class="swarm-ico">${agSvg}</span>` : ""}<span class="ag-key">[${ag.key}]</span> <b>${ag.name}</b></div><small>${alreadyHere ? "ACTIVE" : ag.desc.split(",")[0]}</small>`;
        if (canDeploy) b.addEventListener("click", () => this.deployAgent(ag.id));
        swarmBox.appendChild(b);
      }

      const agentsOnNode = this.op.agentsDeployed.filter((a) => a.nodeId === n.id);
      if (agentsOnNode.length > 0) {
        const rec = document.createElement("button");
        rec.className = "swarm-btn recall";
        rec.innerHTML = `<span class="ag-key">[D]</span> <b>RECALL AGENTS (${agentsOnNode.length})</b><small>Free Deck RAM immediately</small>`;
        rec.addEventListener("click", () => this.recallAgentFromSelected());
        swarmBox.appendChild(rec);
      }
    }

    // ── Tactical Actions ─────────────────────────────────────────────────────
    triggerNodeAction(kind) {
      if (!this.op || this.op.ended) return;
      const n = this.op.nodeMap[this.selectedNodeId];
      if (!n || n.task) return;
      if (!this.isNodeReachable(n)) {
        this.log(`Cannot reach ${n.label} — compromise an adjacent hop first.`, "amber");
        return;
      }
      const zdLvl = this.profile.upgrades.zeroDay || 0;
      const scLvl = this.profile.upgrades.ghostScrubber || 0;
      const ocBoost = this.hasOverclockNear(n.id) ? 1.65 : 1.0;

      if (kind === "recon") {
        if (n.reconned) return;
        this.audio.recon();
        n.task = { type: "recon", progress: 0, duration: 1.25 / ocBoost, noisePerSec: 2.0 };
        this.spawnRipple(n, this.accentColor, 46);
        this.spawnPacketsTo(n, this.accentColor, 4);
        this.log(`RECON probe launched against ${n.label}...`, "cyan");
      } else if (kind === "stealth_breach" || kind === "burst_breach") {
        if (n.owned || n.locked) {
          if (n.locked) {
            this.spawnPopup(n, "AIR-GAP LOCKED!", BASE_COLORS.amber);
            this.log(`${n.label} is behind an Air-Gap Gate! Breach IAM/GATE controller first.`, "amber");
          }
          return;
        }
        if (n.type === "HONEYPOT") { this.tripCanary(n); return; }
        this.audio.breachStart();
        const base = (2.1 + n.sec * 1.4) * (1 - zdLvl * 0.16);
        if (kind === "stealth_breach") {
          n.task = { type: "breach", mode: "stealth", progress: 0, duration: Math.max(1.0, base / ocBoost), noisePerSec: 4.3 * (1 - zdLvl * 0.14), logGain: 26 + n.sec * 6 };
          this.log(`Stealth breach running on ${n.label}... (Click ⚡ CRACK ICE to skill-boost!)`, "emerald");
        } else {
          n.task = { type: "breach", mode: "burst", progress: 0, duration: Math.max(0.55, (base * 0.36) / ocBoost), noisePerSec: 19.0 * (1 - zdLvl * 0.12), logGain: 66 };
          this.log(`0-DAY BURST fired at ${n.label} — watch SIEM spikes!`, "amber");
        }
        this.spawnPacketsTo(n, kind === "burst_breach" ? BASE_COLORS.amber : BASE_COLORS.emerald, 7);
      } else if (kind === "scrub") {
        if (!n.owned || n.logHeat <= 0) return;
        this.audio.click();
        const dur = Math.max(0.85, 2.0 / (1 + scLvl * 0.35));
        n.task = { type: "scrub", progress: 0, duration: dur, noisePerSec: 0 };
        this.log(`Scrubbing auth & kernel logs on ${n.label}...`, "emerald");
      } else if (kind === "drip_exfil" || kind === "rip_exfil") {
        if (!n.owned || !n.objective || n.exfilDone) return;
        this.audio.breachStart();
        const pipeLvl = this.profile.upgrades.exfilPipe || 0;
        const speedMult = (1 + pipeLvl * 0.28) * this.op.relayStats.exfilMult * ocBoost;
        const isRip = kind === "rip_exfil";
        n.task = { type: "exfil", mode: isRip ? "rip" : "drip", progress: 0, rate: (isRip ? 23.5 : 9.6) * speedMult, noisePerSec: isRip ? 15.0 : 3.2 };
        this.log(isRip ? `FULL-RIP EXFIL engaged on ${n.label} — DLP sirens imminent!` : `Low-and-slow DRIP EXFIL engaged on ${n.label}...`, isRip ? "crimson" : "cyan");
      }
      this.renderNodeInspector();
    }

    tripCanary(node) {
      node.reconned = true;
      this.op.canaryTrips++;
      this.audio.canaryTrip();
      this.shake = 16;
      this.glitch = 0.34;
      this.spawnRipple(node, BASE_COLORS.crimson, 105);
      this.spawnBurst(node, BASE_COLORS.crimson, 30);
      this.spawnPopup(node, "CANARY TRIPPED!!", BASE_COLORS.crimson);
      this.showComms(`DAMN! ${node.label} was a live Canary trap — Active Trace locked! Call PHANTOM-IX [F3] or Burn a relay [B]!`, "crimson", "vex", "VEX // HANDLER");
      this.log(`ALERT!! ${node.label} WAS A LIVE CANARY HONEYPOT! SIEM TRIPPED!`, "crimson");
      this.addSiem(100);
      this.renderNodeInspector();
    }

    deployAgent(typeId) {
      if (!this.op || this.op.ended) return;
      const n = this.op.nodeMap[this.selectedNodeId];
      if (!n || !n.owned) { this.log("Compromise a node before deploying swarm agents on it.", "amber"); return; }
      if (this.op.agentsDeployed.length >= this.getMaxAgents()) { this.log("Deck RAM full! Recall an agent [D] or upgrade RAM.", "amber"); return; }
      if (this.op.agentsDeployed.some((a) => a.nodeId === n.id && a.type === typeId)) return;

      const agMeta = AGENT_TYPES[typeId];
      const chLvl = this.profile.upgrades.chaffSuite || 0;
      const ttl = typeId === "chaff" ? 20 + chLvl * 6 : 0;

      this.op.agentsDeployed.push({
        uid: `${typeId}_${Date.now()}_${Math.random()}`,
        type: typeId,
        nodeId: n.id,
        ttl,
        maxTtl: ttl,
        pulseTimer: 0,
        suppressed: 0,
      });

      this.audio.swarmDeploy();
      this.spawnRipple(n, agMeta.color, 64);
      this.spawnBurst(n, agMeta.color, 18);
      this.spawnPopup(n, `+${agMeta.name} AGENT`, agMeta.color);
      this.log(`SWARM DEPLOYED: ${agMeta.name} agent online @ ${n.label}`, "violet");

      if (typeId === "chaff") {
        this.audio.chaffPulse();
        for (const h of this.op.hunters) h.baitedNodeId = n.id;
        this.spawnPopup(n, "HUNTERS BAITED!", BASE_COLORS.amber);
      }
      this.updateTutorialBanner();
      this.renderNodeInspector();
    }

    recallAgentFromSelected() {
      if (!this.op || !this.selectedNodeId) return;
      const before = this.op.agentsDeployed.length;
      this.op.agentsDeployed = this.op.agentsDeployed.filter((a) => a.nodeId !== this.selectedNodeId);
      if (this.op.agentsDeployed.length < before) {
        this.audio.click();
        this.spawnPopup(this.op.nodeMap[this.selectedNodeId], "AGENTS RECALLED", this.accentColor);
        this.renderNodeInspector();
      }
    }

    triggerMidTwist() {
      const tw = this.op.contract.midTwist;
      if (!tw || this.op.midTwistFired) return;
      this.op.midTwistFired = true;
      this.audio.twistAlert();
      this.glitch = 0.24;
      this.shake = 8;
      this.showComms(tw.msg, tw.kind === "bonus_vault" ? "emerald" : "crimson", "vex", "VEX // INTERCEPT");
      this.log(`MID-OP EVENT: ${tw.msg}`, tw.kind === "bonus_vault" ? "emerald" : "crimson");

      if (tw.kind === "bonus_vault") {
        this.op.bonusLoot += 240;
        const target = this.op.nodes.find((n) => n.objective) || this.op.nodes[0];
        this.spawnPopup(target, "+240₡ INTERCEPT!", BASE_COLORS.emerald);
      } else if (tw.kind === "cipher_spike") {
        this.addSiem(22);
      } else if (tw.kind === "hunter_boost") {
        for (const h of this.op.hunters) h.speed *= 1.24;
      } else if (tw.kind === "emergency_hunter") {
        const core = this.op.nodes.find((n) => n.objective) || this.op.nodes[this.op.nodes.length - 1];
        const patrol = [core.id, ...this.op.nodes.slice(1, 5).map((n) => n.id)];
        this.op.hunters.push({
          id: "H3",
          role: "TRACER",
          patrol,
          patrolIdx: 0,
          fromId: core.id,
          toId: patrol[1] || core.id,
          t: 0,
          speed: 0.36,
          baitedNodeId: null,
          scanCooldown: 1.5,
          stunTimer: 0,
        });
        this.spawnRipple(core, BASE_COLORS.crimson, 110);
        this.spawnPopup(core, "BLACK-ICE H3 SPAWNED!", BASE_COLORS.crimson);
      }
    }

    addSiem(amount) {
      if (!this.op || this.op.ended) return;
      const hasIamBackdoor = this.op.nodes.some((n) => (n.type === "IAM" || n.type === "GATE") && n.owned);
      const iamMod = hasIamBackdoor ? 0.85 : 1.0;
      const wingMod = this.op.zeroMintCloakTimer > 0 ? 0.60 : 1.0;
      const scaled = amount * this.op.relayStats.noiseMult * iamMod * wingMod;
      this.op.siem = Math.min(100, this.op.siem + scaled);

      if (this.op.siem >= 100 && !this.op.traceActive) {
        this.op.traceActive = true;
        this.shake = 14;
        this.glitch = 0.3;
        this.audio.traceAlert();
        this.audio.setTension(2);
        this.showComms(`ACTIVE SOC TRACE LOCKED (${Math.ceil(this.op.traceLeft)}s)! Call PHANTOM-IX [F3], Burn a relay [B], or finish the rip and EXTRACT!`, "crimson", "vex", "VEX // ALERT");
        this.log(`!! ACTIVE SOC TRACE LOCKED !! (${Math.ceil(this.op.traceLeft)}s)`, "crimson");
      } else if (!this.op.traceActive && this.op.siem >= 45) {
        this.audio.setTension(1);
      }
    }

    burnOuterRelay() {
      if (!this.op || this.op.ended) return;
      const liveRelays = this.op.relays.filter((r) => !r.burned);
      if (!this.op.traceActive) { this.log("No Active Trace to burn — save your relays until SOC locks on.", "muted"); return; }
      if (liveRelays.length <= 1) { this.log("Cannot burn final live relay — JACK OUT [X] immediately!", "crimson"); return; }
      const victim = liveRelays[liveRelays.length - 1];
      victim.burned = true;
      this.op.relaysBurnedThisOp.push(victim.id);
      const chLvl = this.profile.upgrades.chaffSuite || 0;
      const stall = 9.5 * (1 + chLvl * 0.25);
      this.op.traceLeft = Math.min(this.op.traceMax, this.op.traceLeft + stall);
      this.shake = 12;
      this.glitch = 0.25;
      this.audio.relayBurn();
      this.log(`RELAY TORCHED: ${victim.name} severed! Active Trace stalled +${stall.toFixed(1)}s!`, "amber");
      this.updateOpHUD();
    }

    jackOut(abortOnly = false) {
      if (!this.op || this.op.ended) return;
      this.closeIceModal();
      this.op.ended = true;

      const objectives = this.op.nodes.filter((n) => n.objective);
      const allExfilled = objectives.every((n) => n.exfilDone);

      for (const rid of this.op.relaysBurnedThisOp) {
        if (!this.profile.burnedRelays.includes(rid)) {
          this.profile.burnedRelays.push(rid);
          this.profile.stats.relaysBurned++;
        }
      }

      if (allExfilled && !abortOnly) {
        this.audio.victory();
        const hotNodes = this.op.nodes.filter((n) => n.logHeat >= 10).length;
        const ghostBonus = !this.op.traceActive && hotNodes === 0;
        const cleanSweep = this.op.nodes.filter((n) => n.bonusCredits).every((n) => n.siphonedBonus);
        const noBurn = this.op.relaysBurnedThisOp.length === 0;

        const basePay = this.op.contract.reward;
        const ghostPay = ghostBonus ? Math.round(basePay * 0.4) : 0;
        const sweepPay = cleanSweep && !this.op.contract.isTutorial ? 150 : 0;
        const totalPay = basePay + ghostPay + sweepPay + Math.round(this.op.bonusLoot);

        // Compute leaderboard score (reward + ghost + speed bonus)
        const speedBonus = Math.max(0, Math.round(800 - this.op.elapsed * 4));
        const boardScore = Math.min(24000, totalPay + speedBonus + (ghostBonus ? 500 : 0));

        this.profile.credits += totalPay;
        this.profile.stats.opsWon++;
        this.profile.stats.totalCredits += totalPay;

        const medalsEarned = [];
        if (ghostBonus) {
          medalsEarned.push("GHOST (+40%)");
          this.profile.stats.ghostRuns++;
          this.profile.heat = Math.max(0, this.profile.heat - 20);
        } else if (!this.op.contract.isTutorial) {
          this.profile.heat = Math.min(100, this.profile.heat + (this.op.traceActive ? 18 : 6) + hotNodes * 4);
        }
        if (cleanSweep) medalsEarned.push("CLEAN SWEEP (+150₡)");
        if (noBurn) medalsEarned.push("ZERO BURN");

        if (!this.op.contract.isEndless && !this.op.contract.isDaily && !this.profile.completedOps.includes(this.op.contract.id)) {
          this.profile.completedOps.push(this.op.contract.id);
        }
        if (this.op.contract.dossier && !(this.profile.unlockedDossiers || []).includes(this.op.contract.id)) {
          this.profile.unlockedDossiers = [...(this.profile.unlockedDossiers || []), this.op.contract.id];
        }
        if (this.op.contract.isEndless) this.profile.endlessTier = (this.profile.endlessTier || 1) + 1;
        this.saveProfile();

        const lines = [
          `Contract Payout: +${basePay} ₡ · Side-Loot: +${Math.round(this.op.bonusLoot)} ₡`,
          ghostBonus ? `GHOST BONUS (No Trace + Clean Logs): +${ghostPay} ₡ (-20% Heat)` : `Hot Logs Left: ${hotNodes} | Trace Active: ${this.op.traceActive ? "YES" : "NO"}`,
          `Medals: ${medalsEarned.length ? medalsEarned.join(" · ") : "STANDARD CLEAR"}`,
          `Outside Crew Calls: ${this.op.crewUsedCount} · Elapsed: ${this.op.elapsed.toFixed(1)}s`,
        ];
        if (this.op.contract.dossier) lines.push(`INTEL DECRYPTED: Read "${this.op.contract.dossier.title}" in [05 // DOSSIER]!`);

        this.showDebrief({
          win: true,
          title: ghostBonus ? "EXTRACTION CLEAN // GHOST RATING" : "EXTRACTION SUCCESSFUL",
          subtitle: `${this.op.contract.code} — ${this.op.contract.corp}`,
          lines,
          total: `+${totalPay} ₡`,
          shareCode: this.op.contract.shareCode || null,
        });

        // Async submit verified run to hardened Hostinger Leaderboard
        if (this.op.runToken && !this.op.contract.isTutorial) {
          this.submitVerifiedScore({
            handle: this.profile.handle || "GHOST01",
            op_id: this.op.contract.id,
            op_code: this.op.contract.code,
            score: boardScore,
            elapsed_ms: Math.round(this.op.elapsed * 1000),
            ghost: ghostBonus,
            relays_burned: this.op.relaysBurnedThisOp.length,
            crew_used: this.op.crewUsedCount,
            token: this.op.runToken,
          }).then((res) => {
            const rkEl = document.getElementById("debrief-rank");
            if (res && res.ok && rkEl) {
              rkEl.textContent = `★ GLOBAL LEADERBOARD VERIFIED: RANK #${res.rank} (${res.score} PTS) as ${this.profile.handle}`;
              rkEl.classList.remove("hidden");
            }
          });
        }
      } else {
        this.audio.busted();
        const salvaged = Math.round(this.op.bonusLoot * 0.5);
        this.profile.credits += salvaged;
        if (!this.op.contract.isTutorial) this.profile.heat = Math.min(100, this.profile.heat + (this.op.traceActive ? 14 : 4));
        this.saveProfile();
        this.showDebrief({
          win: false,
          title: "LINK SEVERED // OP ABORTED",
          subtitle: `${this.op.contract.code} — Disconnected before full exfil`,
          lines: [
            `Objectives Cleared: ${objectives.filter((o) => o.exfilDone).length}/${objectives.length}`,
            `Salvaged Side-Loot: +${salvaged} ₡ · Relays Burned: ${this.op.relaysBurnedThisOp.length}`,
            `Regroup, equip a 0-Day Payload Mod in Lab, and run it back.`,
          ],
          total: `+${salvaged} ₡`,
          shareCode: this.op.contract.shareCode || null,
        });
      }
    }

    failOp(reason) {
      if (!this.op || this.op.ended) return;
      this.closeIceModal();
      this.op.ended = true;
      this.audio.busted();
      this.shake = 18;
      this.glitch = 0.4;
      for (const rid of this.op.relaysBurnedThisOp) {
        if (!this.profile.burnedRelays.includes(rid)) this.profile.burnedRelays.push(rid);
      }
      const live = this.op.relays.filter((r) => !r.burned);
      let lostRelayMsg = "None";
      if (reason === "TRACED" && !this.op.contract.isTutorial && live.length > 0 && this.profile.burnedRelays.length < window.GHOST_DATA.relays.length - 1) {
        const lost = live[live.length - 1];
        this.profile.burnedRelays.push(lost.id);
        lostRelayMsg = `${lost.name} seized by SOC`;
      }
      if (!this.op.contract.isTutorial) this.profile.heat = Math.min(100, this.profile.heat + 25);
      this.saveProfile();
      this.showDebrief({
        win: false,
        title: reason === "TRACED" ? "TRACE COMPLETE // COMPROMISED" : "UPLINK WINDOW EXPIRED",
        subtitle: `${this.op.contract.code} — ${this.op.contract.corp}`,
        lines: [
          reason === "TRACED" ? "Active SOC trace reached HOME before disconnect." : "Orbital uplink dropped below horizon.",
          `Relay Casualties: ${lostRelayMsg} · Global Heat: ${this.op.contract.isTutorial ? "0%" : "+25%"}`,
          `Tip: Call KRAKEN [F1] to pull Hunters to DMZ, PHANTOM-IX [F3] for +8s trace pushback, or ⚡ CRACK ICE!`,
        ],
        total: "0 ₡",
        shareCode: this.op.contract.shareCode || null,
      });
    }

    showDebrief(info) {
      this.view = "debrief";
      document.getElementById("screen-op").classList.add("hidden");
      document.getElementById("screen-debrief").classList.remove("hidden");
      const title = document.getElementById("debrief-title");
      title.textContent = info.title;
      title.className = info.win ? "win" : "loss";
      document.getElementById("debrief-sub").textContent = info.subtitle;
      document.getElementById("debrief-total").textContent = info.total;
      document.getElementById("debrief-lines").innerHTML = info.lines.map((l) => `<li>${l}</li>`).join("");
      const rkEl = document.getElementById("debrief-rank");
      if (rkEl) rkEl.classList.add("hidden");
      const copyBtn = document.getElementById("btn-copy-seed");
      if (copyBtn) {
        if (info.shareCode) {
          copyBtn.classList.remove("hidden");
          copyBtn.textContent = `COPY SEED: ${info.shareCode}`;
          copyBtn.onclick = () => {
            navigator.clipboard?.writeText(info.shareCode).catch(() => {});
            copyBtn.textContent = `COPIED ${info.shareCode}!`;
          };
        } else {
          copyBtn.classList.add("hidden");
        }
      }
    }

    // ── Terminal Parser ──────────────────────────────────────────────────────
    execTerminalCommand(raw) {
      this.audio.init();
      this.log(`> ${raw}`, "text");
      const parts = raw.trim().toLowerCase().split(/\s+/);
      const cmd = parts[0], arg = parts[1];
      if (cmd === "help") {
        this.log("CMDS: select <node> | recon | breach | burst | ice | scrub | exfil | rip | deploy <siphon|chaff|scrubber|overclock> | kraken | zeromint | phantomix | emp | clone | inject | burn | jackout", "cyan");
        return;
      }
      if (cmd === "select" || cmd === "cd") {
        const hit = this.op.nodes.find((n) => n.id.toLowerCase() === arg || n.label.toLowerCase().includes(arg || ""));
        if (hit) { this.selectNode(hit.id); this.log(`Focused ${hit.label}`, "cyan"); }
        return;
      }
      if (cmd === "recon" || cmd === "scan") return this.triggerNodeAction("recon");
      if (cmd === "breach" || cmd === "pivot") return this.triggerNodeAction("stealth_breach");
      if (cmd === "burst" || cmd === "0day") return this.triggerNodeAction("burst_breach");
      if (cmd === "ice") return this.openIceBreaker(this.op.nodeMap[this.selectedNodeId]);
      if (cmd === "scrub" || cmd === "clean") return this.triggerNodeAction("scrub");
      if (cmd === "exfil" || cmd === "drip") return this.triggerNodeAction("drip_exfil");
      if (cmd === "rip") return this.triggerNodeAction("rip_exfil");
      if (cmd === "deploy" && AGENT_TYPES[arg]) return this.deployAgent(arg);
      if (cmd === "recall") return this.recallAgentFromSelected();
      if (cmd === "kraken" || cmd === "ddos") return this.callCrew("kraken");
      if (cmd === "zeromint" || cmd === "wingman") return this.callCrew("zeromint");
      if (cmd === "phantomix" || cmd === "bgp") return this.callCrew("phantomix");
      if (cmd === "emp") return this.useConsumable("emp_spike");
      if (cmd === "clone" || cmd === "cloak") return this.useConsumable("ghost_clone");
      if (cmd === "inject") return this.useConsumable("zero_inject");
      if (cmd === "burn") return this.burnOuterRelay();
      if (cmd === "jackout" || cmd === "extract" || cmd === "exit") return this.jackOut(false);
      this.log(`Unrecognized '${cmd}'. Type 'help'.`, "amber");
    }

    log(msg, cls = "text") {
      const el = document.getElementById("term-log");
      if (!el) return;
      const ts = this.op ? `${this.op.elapsed.toFixed(1).padStart(5, "0")}s` : "00.0s";
      const line = document.createElement("div");
      line.className = `log-line ${cls}`;
      line.textContent = `[${ts}] ${msg}`;
      el.appendChild(line);
      while (el.children.length > 60) el.removeChild(el.firstChild);
      el.scrollTop = el.scrollHeight;
    }

    // ── Simulation Tick ──────────────────────────────────────────────────────
    update(dt) {
      this.time += dt;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
      if (this.glitch > 0) this.glitch = Math.max(0, this.glitch - dt);
      if (this.empWave) {
        this.empWave.r += (this.empWave.maxR - this.empWave.r) * Math.min(1, dt * 4.5);
        this.empWave.alpha -= dt * 1.1;
        if (this.empWave.alpha <= 0) this.empWave = null;
      }

      this.particles = this.particles.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; p.life -= dt; return p.life > 0; });
      this.ripples = this.ripples.filter((r) => { r.r += (r.maxR - r.r) * Math.min(1, dt * 6.5); r.alpha -= dt * 1.4; return r.alpha > 0; });
      this.packets = this.packets.filter((pk) => { pk.t += dt * pk.speed; return pk.t < 1; });
      this.popups = this.popups.filter((pp) => { pp.y -= 26 * dt; pp.life -= dt; return pp.life > 0; });
      this.shards = this.shards.filter((sh) => { sh.t += dt * 1.3; return sh.t < 1; });

      if (this.view !== "op" || !this.op || this.op.ended) return;

      const op = this.op;
      op.elapsed += dt;
      if (op.empTimer > 0) op.empTimer = Math.max(0, op.empTimer - dt);
      if (op.ghostCloneTimer > 0) op.ghostCloneTimer = Math.max(0, op.ghostCloneTimer - dt);
      if (op.dmzFloodTimer > 0) op.dmzFloodTimer = Math.max(0, op.dmzFloodTimer - dt);
      if (op.zeroMintCloakTimer > 0) op.zeroMintCloakTimer = Math.max(0, op.zeroMintCloakTimer - dt);

      let crewDirty = false;
      for (const k of Object.keys(op.crewCooldowns)) {
        if (op.crewCooldowns[k] > 0) {
          const prev = Math.ceil(op.crewCooldowns[k]);
          op.crewCooldowns[k] = Math.max(0, op.crewCooldowns[k] - dt);
          if (Math.ceil(op.crewCooldowns[k]) !== prev) crewDirty = true;
        }
      }
      if (crewDirty) this.renderCrewBar();

      if (op.timeLimit > 0) {
        op.timeLeft -= dt;
        if (op.timeLeft <= 0) { this.failOp("TIMEOUT"); return; }
      }
      if (op.traceActive) {
        op.traceLeft -= dt;
        if (op.traceLeft <= 0) { this.failOp("TRACED"); return; }
      } else {
        if (!op.nodes.some((n) => !!n.task) && op.siem > 0) {
          op.siem = Math.max(0, op.siem - dt * 2.4);
          if (op.siem < 35) this.audio.setTension(0);
        }
      }

      if (op.contract.midTwist && !op.midTwistFired) {
        const objs = op.nodes.filter((n) => n.objective);
        const totSize = objs.reduce((s, n) => s + n.exfilSize, 0) || 1;
        const totDone = objs.reduce((s, n) => s + n.exfilProgress, 0);
        if (totDone / totSize >= (op.contract.midTwist.triggerPct || 0.5)) this.triggerMidTwist();
      }

      // Sleeper Rootkit Payload Mod: owned DB & JUMP nodes passively self-scrub logs!
      if ((this.profile.equippedMod || "stock") === "sleeper_rootkit") {
        for (const n of op.nodes) {
          if (n.owned && (n.type === "DB" || n.type === "JUMP") && n.logHeat > 0) {
            n.logHeat = Math.max(0, n.logHeat - 10 * dt);
          }
        }
      }

      // Node Tasks
      let uiDirty = false;
      for (const n of op.nodes) {
        if (!n.task) continue;
        const tk = n.task;
        if (tk.noisePerSec > 0) this.addSiem(tk.noisePerSec * dt);

        if (tk.type === "exfil") {
          n.exfilProgress = Math.min(n.exfilSize, n.exfilProgress + tk.rate * dt);
          n.logHeat = Math.min(100, n.logHeat + (tk.mode === "rip" ? 13 : 3.2) * dt);
          op.exfilSoundTick += dt;
          if (op.exfilSoundTick >= 0.25) {
            op.exfilSoundTick = 0;
            this.audio.exfilTick(n.exfilProgress / n.exfilSize);
            this.spawnPacketsFrom(n, tk.mode === "rip" ? BASE_COLORS.crimson : this.accentColor, 1);
            this.spawnExfilShard(n, tk.mode === "rip" ? BASE_COLORS.crimson : BASE_COLORS.emerald);
          }
          if (n.exfilProgress >= n.exfilSize) {
            n.exfilDone = true;
            n.task = null;
            this.audio.breachSuccess();
            this.spawnRipple(n, BASE_COLORS.emerald, 90);
            this.spawnBurst(n, BASE_COLORS.emerald, 26);
            this.spawnPopup(n, "VAULT EXFILLED!", BASE_COLORS.emerald);
            this.log(`VAULT EXFIL COMPLETE: ${n.label}!`, "emerald");
            uiDirty = true;
          }
        } else {
          tk.progress += dt;
          if (tk.progress >= tk.duration) {
            if (this.iceGame && this.iceGame.nodeId === n.id) this.closeIceModal();
            n.task = null;
            uiDirty = true;
            if (tk.type === "recon") {
              n.reconned = true;
              this.spawnRipple(n, n.type === "HONEYPOT" ? BASE_COLORS.crimson : this.accentColor, 58);
              if (n.type === "HONEYPOT") {
                this.audio.canaryTrip();
                this.spawnPopup(n, "CANARY TRAP!", BASE_COLORS.crimson);
                this.log(`RECON WARNING: ${n.label} is a LIVE CANARY HONEYPOT — DO NOT BREACH!`, "crimson");
              } else {
                this.audio.click();
                this.spawnPopup(n, `SEC ${n.sec} SCANNED`, this.accentColor);
              }
            } else if (tk.type === "breach") {
              n.owned = true;
              n.reconned = true;
              n.logHeat = Math.min(100, n.logHeat + (tk.logGain || 34));
              this.audio.breachSuccess();
              this.spawnRipple(n, BASE_COLORS.emerald, 72);
              this.spawnBurst(n, this.accentColor, 20);
              this.spawnPopup(n, "COMPROMISED", BASE_COLORS.emerald);
              this.log(`COMPROMISED: ${n.label} (Logs ${Math.round(n.logHeat)}%)`, "emerald");

              // Worm Jump 0-Day Payload Mod: auto-RECON all neighbors on breach!
              if ((this.profile.equippedMod || "stock") === "worm_jump") {
                for (const nid of op.adj[n.id]) {
                  const nb = op.nodeMap[nid];
                  if (nb && !nb.reconned) {
                    nb.reconned = true;
                    this.spawnRipple(nb, nb.type === "HONEYPOT" ? BASE_COLORS.crimson : BASE_COLORS.emerald, 44);
                    if (nb.type === "HONEYPOT") this.spawnPopup(nb, "WORM: CANARY!", BASE_COLORS.crimson);
                  }
                }
              }

              if (n.type === "IAM" || n.type === "GATE") {
                this.spawnPopup(n, "BACKDOOR -15% SIEM", this.accentColor);
              }
              if (n.unlocks && op.nodeMap[n.unlocks]) {
                op.nodeMap[n.unlocks].locked = false;
                this.spawnRipple(op.nodeMap[n.unlocks], BASE_COLORS.amber, 96);
                this.spawnPopup(op.nodeMap[n.unlocks], "AIR-GAP UNLOCKED!", BASE_COLORS.amber);
                this.log(`AIR-GAP GATE RELEASED: ${op.nodeMap[n.unlocks].label}!`, "amber");
              }
              if (n.bonusCredits && !n.siphonedBonus) {
                const grab = Math.round(n.bonusCredits * 0.4);
                op.bonusLoot += grab;
                this.spawnPopup(n, `+${grab}₡ CREDS`, BASE_COLORS.violet);
              }
            } else if (tk.type === "scrub") {
              n.logHeat = 0;
              this.audio.scrubDone();
              this.spawnRipple(n, BASE_COLORS.emerald, 52);
              this.spawnPopup(n, "LOGS CLEANED", BASE_COLORS.emerald);
            }
          }
        }
      }

      // Autonomous Agent Swarms
      const chLvl = this.profile.upgrades.chaffSuite || 0;
      const scLvl = this.profile.upgrades.ghostScrubber || 0;
      op.agentsDeployed = op.agentsDeployed.filter((ag) => {
        const node = op.nodeMap[ag.nodeId];
        if (!node) return false;
        if (ag.suppressed > 0) {
          ag.suppressed = Math.max(0, ag.suppressed - dt);
          return true;
        }
        ag.pulseTimer += dt;
        if (ag.type === "chaff") {
          ag.ttl -= dt;
          if (ag.pulseTimer >= 2.2) {
            ag.pulseTimer = 0;
            this.spawnRipple(node, BASE_COLORS.amber, 42);
            if (op.dmzFloodTimer <= 0) for (const h of op.hunters) h.baitedNodeId = node.id;
          }
          if (ag.ttl <= 0) { uiDirty = true; return false; }
        } else if (ag.type === "scrubber") {
          const rate = (16 + scLvl * 6) * dt;
          node.logHeat = Math.max(0, node.logHeat - rate);
          for (const nid of op.adj[node.id]) op.nodeMap[nid].logHeat = Math.max(0, op.nodeMap[nid].logHeat - rate * 0.45);
        } else if (ag.type === "siphon") {
          if (node.bonusCredits && !node.siphonedBonus) {
            const gain = (28 + chLvl * 10) * dt;
            op.bonusLoot += gain;
            node._siphonAcc = (node._siphonAcc || 0) + gain;
            if (node._siphonAcc >= node.bonusCredits * 0.65) {
              node.siphonedBonus = true;
              this.spawnPopup(node, "BONUS DRAINED!", BASE_COLORS.violet);
              uiDirty = true;
            }
          }
          if (node.objective && !node.exfilDone) {
            const pipeLvl = this.profile.upgrades.exfilPipe || 0;
            const drip = (7.2 + chLvl * 2.2) * (1 + pipeLvl * 0.2) * dt;
            node.exfilProgress = Math.min(node.exfilSize, node.exfilProgress + drip);
            this.addSiem(1.3 * dt);
            if (ag.pulseTimer >= 0.75) {
              ag.pulseTimer = 0;
              this.spawnPacketsFrom(node, BASE_COLORS.violet, 1);
              this.spawnExfilShard(node, BASE_COLORS.violet);
            }
            if (node.exfilProgress >= node.exfilSize) {
              node.exfilDone = true;
              this.audio.breachSuccess();
              this.spawnRipple(node, BASE_COLORS.emerald, 90);
              this.spawnPopup(node, "SWARM EXFIL OK!", BASE_COLORS.emerald);
              uiDirty = true;
            }
          }
        }
        return true;
      });

      // Specialist SOC Hunter Drones (WATCHER / SENTINEL / TRACER)
      const dmzNode = op.nodes.find((n) => n.entry) || op.nodes[0];
      for (const h of op.hunters) {
        h.scanCooldown = Math.max(0, h.scanCooldown - dt);
        if (h.stunTimer > 0) { h.stunTimer = Math.max(0, h.stunTimer - dt); continue; }
        if (op.empTimer > 0) continue;

        h.t += h.speed * dt;
        if (h.t >= 1) {
          h.t = 0;
          h.fromId = h.toId;
          const curNode = op.nodeMap[h.fromId];

          if (curNode && h.scanCooldown <= 0) {
            const hasChaffHere = op.agentsDeployed.some((a) => a.nodeId === curNode.id && a.type === "chaff" && a.suppressed <= 0);
            if (op.dmzFloodTimer > 0 && curNode.id === dmzNode.id) {
              h.scanCooldown = 2.0;
              this.spawnRipple(curNode, BASE_COLORS.crimson, 48);
            } else if (hasChaffHere) {
              h.scanCooldown = 2.4;
              this.spawnRipple(curNode, BASE_COLORS.amber, 48);
            } else {
              // SENTINEL specialist suppresses deployed Swarm Agents on contact!
              if (h.role === "SENTINEL") {
                const targets = op.agentsDeployed.filter((a) => a.nodeId === curNode.id && a.type !== "chaff");
                if (targets.length) {
                  for (const ag of targets) ag.suppressed = 4.5;
                  this.spawnPopup(curNode, "SENTINEL SUPPRESSED!", BASE_COLORS.amber);
                  this.log(`SENTINEL ${h.id} suppressed swarm agent(s) @ ${curNode.label} (4.5s)!`, "amber");
                }
              }
              if (op.ghostCloneTimer <= 0 && (curNode.logHeat >= 22 || (curNode.task && curNode.task.noisePerSec >= 10))) {
                // Mirror Counter-ICE Payload Mod reflects first detection!
                if (op.mirrorTrapReady) {
                  op.mirrorTrapReady = false;
                  h.stunTimer = 4.5;
                  this.audio.empBlast();
                  this.spawnRipple(curNode, BASE_COLORS.amber, 80);
                  this.spawnPopup(curNode, "MIRROR REFLECT! STUNNED", BASE_COLORS.amber);
                  this.log(`MIRROR COUNTER-ICE reflected ${h.id} @ ${curNode.label} — Hunter stunned 4.5s!`, "amber");
                } else {
                  h.scanCooldown = 3.2;
                  this.shake = 8;
                  this.glitch = 0.2;
                  this.audio.canaryTrip();
                  this.spawnRipple(curNode, BASE_COLORS.crimson, 76);
                  if (h.role === "TRACER" && op.traceActive) {
                    op.traceLeft = Math.max(0.5, op.traceLeft - 2.5);
                    this.spawnPopup(curNode, "TRACER -2.5s CLOCK!", BASE_COLORS.crimson);
                    this.log(`TRACER ${h.id} accelerated Active Trace -2.5s @ ${curNode.label}!`, "crimson");
                  } else {
                    this.spawnPopup(curNode, "+34 SIEM! SPOTTED", BASE_COLORS.crimson);
                    this.addSiem(34);
                    this.log(`${h.role} ${h.id} DETECTED HOT LOGS @ ${curNode.label}! (+34 SIEM)`, "crimson");
                  }
                }
              }
            }
          }

          // Next hop priority: KRAKEN DMZ Flood > CHAFF Bait > Normal Patrol
          const activeChaff = op.agentsDeployed.find((a) => a.type === "chaff" && a.suppressed <= 0);
          if (op.dmzFloodTimer > 0) {
            h.baitedNodeId = dmzNode.id;
            h.toId = h.fromId === dmzNode.id ? h.fromId : this.nextHopToward(h.fromId, dmzNode.id);
          } else if (activeChaff) {
            h.baitedNodeId = activeChaff.nodeId;
            h.toId = h.fromId === activeChaff.nodeId ? h.fromId : this.nextHopToward(h.fromId, activeChaff.nodeId);
          } else {
            h.baitedNodeId = null;
            h.patrolIdx = (h.patrolIdx + 1) % h.patrol.length;
            h.toId = this.nextHopToward(h.fromId, h.patrol[h.patrolIdx]);
          }
        }
      }

      if (uiDirty) {
        this.renderNodeInspector();
        this.updateTutorialBanner();
      }
      this.updateOpHUD();
    }

    nextHopToward(fromId, targetId) {
      if (fromId === targetId) return fromId;
      const q = [[fromId]];
      const seen = new Set([fromId]);
      while (q.length) {
        const path = q.shift();
        const last = path[path.length - 1];
        for (const nb of this.op.adj[last] || []) {
          if (nb === targetId) return path.length === 1 ? nb : path[1];
          if (!seen.has(nb)) { seen.add(nb); q.push([...path, nb]); }
        }
      }
      return targetId;
    }

    updateOpHUD() {
      const op = this.op;
      if (!op) return;
      const siemPct = Math.round(op.siem);
      const siemBar = document.getElementById("siem-bar-fill");
      siemBar.style.width = `${siemPct}%`;
      siemBar.style.background = op.traceActive || siemPct >= 80 ? BASE_COLORS.crimson : siemPct >= 45 ? BASE_COLORS.amber : this.accentColor;
      document.getElementById("siem-val").textContent = op.traceActive ? "TRACE LOCKED" : `${siemPct}%`;
      document.getElementById("siem-val").style.color = op.traceActive ? BASE_COLORS.crimson : siemPct >= 45 ? BASE_COLORS.amber : this.accentColor;

      const traceBox = document.getElementById("trace-pill");
      if (op.traceActive) {
        traceBox.classList.add("danger");
        traceBox.textContent = `TRACE: ${op.traceLeft.toFixed(1)}s`;
      } else if (op.dmzFloodTimer > 0) {
        traceBox.classList.remove("danger");
        traceBox.textContent = `FLOOD: ${op.dmzFloodTimer.toFixed(1)}s`;
      } else if (op.empTimer > 0) {
        traceBox.classList.remove("danger");
        traceBox.textContent = `EMP: ${op.empTimer.toFixed(1)}s`;
      } else if (op.ghostCloneTimer > 0) {
        traceBox.classList.remove("danger");
        traceBox.textContent = `CLOAK: ${op.ghostCloneTimer.toFixed(1)}s`;
      } else {
        traceBox.classList.remove("danger");
        traceBox.textContent = `TRACE: DARK`;
      }

      const clockBox = document.getElementById("clock-pill");
      if (op.timeLimit > 0) {
        clockBox.textContent = `WIN: ${Math.max(0, op.timeLeft).toFixed(0)}s`;
        clockBox.classList.toggle("danger", op.timeLeft < 30);
      } else {
        clockBox.textContent = `T+${op.elapsed.toFixed(0)}s`;
        clockBox.classList.remove("danger");
      }

      const objs = op.nodes.filter((n) => n.objective);
      const done = objs.filter((n) => n.exfilDone).length;
      const allDone = done === objs.length;
      document.getElementById("obj-pill").textContent = `VAULTS: ${done}/${objs.length}`;
      document.getElementById("obj-pill").classList.toggle("ready", allDone);

      const liveRelays = op.relays.filter((r) => !r.burned).length;
      const burnBtn = document.getElementById("btn-burn-relay");
      burnBtn.disabled = !op.traceActive || liveRelays <= 1;
      burnBtn.textContent = `[B] BURN (${liveRelays})`;

      const jackBtn = document.getElementById("btn-jack-out");
      jackBtn.textContent = allDone ? `[X] EXTRACT` : `[X] JACK OUT`;
      jackBtn.classList.toggle("extract-ready", allDone);

      // Crystal-Clear On-Map Extract CTA Banner!
      const ctaBar = document.getElementById("extract-cta-bar");
      const ctaMsg = document.getElementById("extract-cta-msg");
      if (allDone && !op.ended) {
        const hotCount = op.nodes.filter((n) => n.logHeat >= 10).length;
        ctaBar.classList.remove("hidden");
        if (!op.extractChimePlayed) {
          op.extractChimePlayed = true;
          this.audio.extractReady();
        }
        if (hotCount === 0 && !op.traceActive) {
          ctaBar.classList.remove("hot");
          ctaMsg.textContent = "★ ALL LOGS CLEAN — +40% GHOST BONUS LOCKED! READY TO VANISH:";
          if (!op.ghostReadyChimePlayed) {
            op.ghostReadyChimePlayed = true;
            this.audio.extractReady();
            this.showComms("All logs scrubbed clean — Ghost Rating locked! Hit [▶ EXTRACT & VANISH] right on the map!", "emerald", "vex", "VEX // EXTRACT READY");
          }
        } else if (hotCount > 0 && !op.traceActive) {
          ctaBar.classList.add("hot");
          ctaMsg.textContent = `VAULT SECURED! Scrub ${hotCount} hot node(s) for +40% Ghost Bonus — or extract now:`;
        } else {
          ctaBar.classList.remove("hot");
          ctaMsg.textContent = "VAULT SECURED UNDER TRACE — GET OFF THE WIRE NOW!";
        }
      } else {
        ctaBar.classList.add("hidden");
      }
    }

    // ── Visual FX Helpers ────────────────────────────────────────────────────
    nodeScreenPos(n) {
      const topPad = 82, botPad = 42, xPad = 34;
      return { x: xPad + n.x * (this.canvasW - xPad * 2), y: topPad + n.y * (this.canvasH - topPad - botPad) };
    }

    hitTestNode(px, py) {
      for (const n of this.op.nodes) {
        const pos = this.nodeScreenPos(n);
        if (Math.hypot(px - pos.x, py - pos.y) <= 30) return n;
      }
      return null;
    }

    spawnRipple(node, color, maxR = 60) {
      const p = this.nodeScreenPos(node);
      this.ripples.push({ x: p.x, y: p.y, r: 14, maxR, color, alpha: 0.92 });
    }

    spawnPopup(node, text, color = this.accentColor) {
      const p = this.nodeScreenPos(node);
      this.popups.push({ x: p.x, y: p.y - 24, text, color, life: 1.45, maxLife: 1.45 });
    }

    spawnBurst(node, color, count = 16) {
      const p = this.nodeScreenPos(node);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 145;
        this.particles.push({ x: p.x, y: p.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life: 0.45 + Math.random() * 0.45, size: 1.6 + Math.random() * 2.4 });
      }
    }

    spawnExfilShard(node, color) {
      const p = this.nodeScreenPos(node);
      this.shards.push({ x0: p.x, y0: p.y, x1: 42 + Math.random() * (this.canvasW - 84), y1: 42, t: 0, color });
    }

    spawnPacketsTo(targetNode, color, count = 4) {
      const srcNode = this.getPivotSource(targetNode.id) || targetNode;
      for (let i = 0; i < count; i++) this.packets.push({ fromId: srcNode.id, toId: targetNode.id, t: -i * 0.14, speed: 1.7, color });
    }

    spawnPacketsFrom(srcNode, color, count = 2) {
      const nbs = this.op.adj[srcNode.id];
      const dst = nbs.find((id) => this.op.nodeMap[id].owned) || nbs[0];
      if (!dst) return;
      for (let i = 0; i < count; i++) this.packets.push({ fromId: srcNode.id, toId: dst, t: 0, speed: 1.9, color });
    }

    // ── Live 16-Bar LED FFT Spectrum Visualizer (Topbar) ─────────────────────
    renderFftBars(fft) {
      if (!this.fftCtx) return;
      const ctx = this.fftCtx;
      ctx.clearRect(0, 0, 76, 22);
      const bw = 3.6;
      for (let i = 0; i < 16; i++) {
        const v = fft.bars[i] || 0;
        const h = Math.max(2, v * 19);
        ctx.fillStyle = v > 0.72 ? BASE_COLORS.crimson : v > 0.45 ? BASE_COLORS.emerald : this.accentColor;
        ctx.fillRect(2 + i * 4.6, 21 - h, bw, h);
      }
    }

    // ── 3D-Projected Rotating Wireframe Globe (Pure Math, Zero GPU Cook) ─────
    draw3DGlobe(ctx, cx, cy, rad, bass) {
      ctx.save();
      const rotY = this.time * 0.22;
      const tilt = 0.34;
      const scaleR = rad * (1 + bass * 0.055);
      ctx.strokeStyle = this.op && this.op.traceActive ? `rgba(255,42,85,${0.09 + bass * 0.08})` : `rgba(0,240,255,${0.08 + bass * 0.07})`;
      ctx.lineWidth = 1;

      const proj = (lat, lon) => {
        const x0 = Math.cos(lat) * Math.sin(lon + rotY);
        const y0 = Math.sin(lat);
        const z0 = Math.cos(lat) * Math.cos(lon + rotY);
        const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
        const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
        return { x: cx + x0 * scaleR, y: cy + y1 * scaleR, z: z1 };
      };

      // Longitude meridians
      for (let m = 0; m < 8; m++) {
        const lon = (m / 8) * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const lat = -Math.PI / 2 + (i / 24) * Math.PI;
          const pt = proj(lat, lon);
          i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      // Latitude rings
      for (let l = -2; l <= 2; l++) {
        const lat = (l / 3) * (Math.PI / 2);
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const lon = (i / 28) * Math.PI * 2;
          const pt = proj(lat, lon);
          i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // ── 60/120 FPS Audio-Reactive Canvas2D Renderer ──────────────────────────
    renderCanvas(fft) {
      const ctx = this.ctx;
      const w = this.canvasW;
      const h = this.canvasH;
      const bass = fft ? fft.bass : 0;

      ctx.save();
      if (this.shake > 0.2) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

      ctx.fillStyle = BASE_COLORS.bg;
      ctx.fillRect(0, 0, w, h);

      // Audio-reactive tactical grid
      ctx.strokeStyle = `rgba(0, 240, 255, ${(0.038 + bass * 0.045).toFixed(3)})`;
      ctx.lineWidth = 1;
      const gs = 34;
      ctx.beginPath();
      for (let x = 0; x < w; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y < h; y += gs) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // 3D Rotating Wireframe Globe behind map
      this.draw3DGlobe(ctx, w * 0.5, (h + 66) * 0.5, Math.min(w, h) * 0.36, bass);

      // Radar sweep
      const sweepX = ((this.time * 58) % (w + 180)) - 90;
      const grad = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 12, 0);
      grad.addColorStop(0, "rgba(0,240,255,0)");
      grad.addColorStop(1, this.op && this.op.traceActive ? "rgba(255,42,85,0.09)" : "rgba(0,240,255,0.055)");
      ctx.fillStyle = grad;
      ctx.fillRect(sweepX - 70, 0, 82, h);

      if (!this.op) { ctx.restore(); return; }

      // Holographic Corporate Crest Watermark (pulses with YuE2 bass!)
      if (window.GHOST_VECTORS) {
        const cid = this.op.contract.isEndless || this.op.contract.isDaily ? "endless" : this.op.contract.id;
        const corpDef = window.GHOST_VECTORS.corps[cid];
        if (corpDef) {
          const wmImg = window.GHOST_VECTORS.getSprite("corp_" + cid, corpDef.svg);
          if (wmImg && wmImg.complete && wmImg.naturalWidth > 0) {
            const sz = Math.min(w, h) * (0.39 + bass * 0.04);
            ctx.save();
            ctx.globalAlpha = 0.08 + bass * 0.05;
            ctx.drawImage(wmImg, w / 2 - sz / 2, (h + 66) / 2 - sz / 2, sz, sz);
            ctx.restore();
          }
        }
      }

      // 1. Curved Bounce-Chain Arcs + Vector World Map
      this.drawBounceChainArcs(ctx, w, bass);

      // 2. Network Edges
      for (const [aId, bId] of this.op.edges) {
        const a = this.op.nodeMap[aId], b = this.op.nodeMap[bId];
        const pa = this.nodeScreenPos(a), pb = this.nodeScreenPos(b);
        const bothOwned = a.owned && b.owned, oneOwned = a.owned || b.owned;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = bothOwned ? this.accentColor : oneOwned ? "rgba(0,240,255,0.32)" : "rgba(75,98,126,0.26)";
        ctx.globalAlpha = bothOwned ? 0.72 + bass * 0.2 : 1;
        ctx.lineWidth = bothOwned ? 2.2 : 1.3;
        if (!bothOwned && oneOwned) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Active Laser Beams
      for (const n of this.op.nodes) {
        if (!n.task) continue;
        const src = this.getPivotSource(n.id);
        if (!src) continue;
        const p1 = this.nodeScreenPos(src), p2 = this.nodeScreenPos(n);
        const col = n.task.type === "exfil" ? (n.task.mode === "rip" ? BASE_COLORS.crimson : this.accentColor) : n.task.mode === "burst" ? BASE_COLORS.amber : BASE_COLORS.emerald;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14 + bass * 8;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -this.time * 58;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.restore();
      }

      // 4. KRAKEN DMZ Flood Storm Ring
      if (this.op.dmzFloodTimer > 0) {
        const dmz = this.op.nodes.find((n) => n.entry) || this.op.nodes[0];
        const p = this.nodeScreenPos(dmz);
        ctx.save();
        ctx.strokeStyle = BASE_COLORS.crimson;
        ctx.shadowColor = BASE_COLORS.crimson;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([8, 4]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 38 + Math.sin(this.time * 16) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Hunter Patrol Sightlines + EMP Blue Lightning Arcs!
      for (const h of this.op.hunters) {
        const a = this.nodeScreenPos(this.op.nodeMap[h.fromId]);
        const b = this.nodeScreenPos(this.op.nodeMap[h.toId]);
        const x = a.x + (b.x - a.x) * h.t, y = a.y + (b.y - a.y) * h.t;
        ctx.save();
        ctx.strokeStyle = this.op.empTimer > 0 || h.stunTimer > 0 ? "rgba(0,240,255,0.45)" : h.baitedNodeId ? "rgba(255,176,0,0.48)" : "rgba(255,42,85,0.44)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        // Jagged EMP lightning crackle around frozen Hunters
        if (this.op.empTimer > 0 || h.stunTimer > 0) {
          ctx.setLineDash([]);
          ctx.strokeStyle = BASE_COLORS.cyan;
          ctx.shadowColor = BASE_COLORS.cyan;
          ctx.shadowBlur = 12;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let k = 0; k < 5; k++) {
            const ang = (Math.PI * 2 * k) / 5 + this.time * 9;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(ang) * 18 + (Math.random() - 0.5) * 6, y + Math.sin(ang) * 18 + (Math.random() - 0.5) * 6);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Expanding Hex-Lattice EMP Shockwave
      if (this.empWave) {
        ctx.save();
        ctx.strokeStyle = BASE_COLORS.cyan;
        ctx.globalAlpha = Math.max(0, this.empWave.alpha);
        ctx.lineWidth = 3;
        ctx.shadowColor = BASE_COLORS.cyan;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i + this.time;
          const vx = w / 2 + Math.cos(a) * this.empWave.r;
          const vy = h / 2 + Math.sin(a) * this.empWave.r;
          i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 7. Exfil Data Shards rocketing upward into the Bounce Chain!
      for (const sh of this.shards) {
        const x = sh.x0 + (sh.x1 - sh.x0) * sh.t;
        const y = sh.y0 + (sh.y1 - sh.y0) * sh.t - Math.sin(sh.t * Math.PI) * 34;
        ctx.save();
        ctx.fillStyle = sh.color;
        ctx.shadowColor = sh.color;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 1 - sh.t * 0.4;
        ctx.fillRect(x - 2.5, y - 5, 5, 10);
        ctx.restore();
      }

      // 8. Packets & Ripples
      for (const pk of this.packets) {
        if (pk.t < 0) continue;
        const a = this.nodeScreenPos(this.op.nodeMap[pk.fromId]), b = this.nodeScreenPos(this.op.nodeMap[pk.toId]);
        const x = a.x + (b.x - a.x) * pk.t, y = a.y + (b.y - a.y) * pk.t;
        ctx.save();
        ctx.fillStyle = pk.color; ctx.shadowColor = pk.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      for (const rp of this.ripples) {
        ctx.save();
        ctx.strokeStyle = rp.color; ctx.globalAlpha = Math.max(0, rp.alpha); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // 9. Nodes + Hunters + Particles + Popups
      const tutGoal = this.getTutorialGoal();
      for (const n of this.op.nodes) this.drawNode(ctx, n, tutGoal && tutGoal.nodeId === n.id, bass);
      for (const h of this.op.hunters) this.drawHunter(ctx, h);
      for (const p of this.particles) {
        ctx.save(); ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); ctx.restore();
      }
      for (const pp of this.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pp.life / (pp.maxLife * 0.45)));
        ctx.font = "800 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#04070d"; ctx.fillText(pp.text, pp.x + 1, pp.y + 1);
        ctx.fillStyle = pp.color; ctx.shadowColor = pp.color; ctx.shadowBlur = 8;
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      }
      if (this.glitch > 0) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(255,42,85,0.18)" : "rgba(0,240,255,0.16)";
          ctx.fillRect(0, Math.random() * h, w, 6 + Math.random() * 18);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    drawBounceChainArcs(ctx, w, bass = 0) {
      const op = this.op;
      const hops = [
        { label: "HOME", kind: "home", burned: false },
        ...op.relays.map((r) => ({ label: r.region, kind: "relay", burned: r.burned })),
        { label: "TARGET", kind: "target", burned: false },
      ];
      const y = 42, pad = 42, span = Math.max(200, w - pad * 2), step = span / (hops.length - 1);
      const traceFrac = op.traceActive ? 1 - Math.max(0, op.traceLeft / op.traceMax) : 0;

      ctx.save();
      ctx.fillStyle = "rgba(8, 14, 26, 0.80)";
      ctx.fillRect(0, 0, w, 66);
      if (window.GHOST_VECTORS && window.GHOST_VECTORS.worldMap) {
        const mapImg = window.GHOST_VECTORS.getSprite("world_map", window.GHOST_VECTORS.worldMap);
        if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) ctx.drawImage(mapImg, 0, 2, w, 62);
      }
      ctx.strokeStyle = "rgba(0, 240, 255, 0.16)";
      ctx.beginPath(); ctx.moveTo(0, 66); ctx.lineTo(w, 66); ctx.stroke();

      for (let i = 0; i < hops.length - 1; i++) {
        const x1 = pad + i * step, x2 = pad + (i + 1) * step;
        ctx.strokeStyle = hops[i].burned || hops[i + 1].burned ? "rgba(255,42,85,0.22)" : "rgba(0, 240, 255, 0.36)";
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.quadraticCurveTo((x1 + x2) / 2, y - 22, x2, y); ctx.stroke();
      }

      if (op.traceActive) {
        const totalSegs = hops.length - 1, burnProgress = traceFrac * totalSegs;
        ctx.strokeStyle = BASE_COLORS.crimson;
        ctx.shadowColor = BASE_COLORS.crimson;
        ctx.shadowBlur = 12 + bass * 12;
        ctx.lineWidth = 3 + bass * 1.4;
        for (let s = 0; s < totalSegs; s++) {
          const segIdx = totalSegs - 1 - s;
          const segFill = Math.max(0, Math.min(1, burnProgress - s));
          if (segFill <= 0) continue;
          const xRight = pad + (segIdx + 1) * step, xLeft = pad + segIdx * step, cx = (xLeft + xRight) / 2, cy = y - 22;
          ctx.beginPath();
          for (let k = 0; k <= 16; k++) {
            const u = (k / 16) * segFill;
            const px = (1 - u) * (1 - u) * xRight + 2 * (1 - u) * u * cx + u * u * xLeft;
            const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * y;
            k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.stroke();
          if (segFill < 1) {
            const u = segFill;
            const sx = (1 - u) * (1 - u) * xRight + 2 * (1 - u) * u * cx + u * u * xLeft;
            const sy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * y;
            ctx.fillStyle = "#fff";
            ctx.beginPath(); ctx.arc(sx, sy, 4 + Math.sin(this.time * 18) * 1.4, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.shadowBlur = 0;
      }

      hops.forEach((hp, i) => {
        const x = pad + i * step;
        const col = hp.burned ? "#3b222a" : hp.kind === "home" ? BASE_COLORS.emerald : hp.kind === "target" ? BASE_COLORS.crimson : this.accentColor;
        ctx.fillStyle = "#0a101d"; ctx.strokeStyle = col; ctx.shadowColor = hp.burned ? "transparent" : col; ctx.shadowBlur = hp.burned ? 0 : 8; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.fillStyle = hp.burned ? "#7a4452" : BASE_COLORS.text; ctx.font = "700 9.5px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
        ctx.fillText(hp.burned ? `${hp.label}[X]` : hp.label, x, y + 18);
      });
      ctx.restore();
    }

    drawNode(ctx, n, isTutorialBeacon = false, bass = 0) {
      const p = this.nodeScreenPos(n);
      const selected = n.id === this.selectedNodeId, hovered = n.id === this.hoverNodeId, reachable = this.isNodeReachable(n);
      const isCanaryKnown = n.type === "HONEYPOT" && n.reconned;

      let stroke = BASE_COLORS.slate;
      if (isCanaryKnown) stroke = BASE_COLORS.crimson;
      else if (n.locked) stroke = BASE_COLORS.amber;
      else if (n.exfilDone) stroke = BASE_COLORS.emerald;
      else if (n.owned) stroke = this.accentColor;
      else if (reachable) stroke = "#72a8c8";

      const r = (n.objective ? 21 : 17) + (n.objective ? bass * 2.2 : 0);
      ctx.save();

      if (isTutorialBeacon) {
        const pulse = r + 13 + Math.sin(this.time * 7) * 4;
        ctx.strokeStyle = BASE_COLORS.amber; ctx.shadowColor = BASE_COLORS.amber; ctx.shadowBlur = 14; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
      if (n.owned && this.op.ghostCloneTimer > 0) {
        ctx.strokeStyle = "rgba(0,255,157,0.5)"; ctx.lineWidth = 2; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 11, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      if (selected || hovered) {
        ctx.strokeStyle = selected ? this.accentColor : "rgba(0,240,255,0.45)"; ctx.lineWidth = selected ? 2 : 1.2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 8 + Math.sin(this.time * 5) * 1.4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      if (n.logHeat >= 10) {
        ctx.strokeStyle = n.logHeat >= 50 ? BASE_COLORS.crimson : BASE_COLORS.amber; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 4, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n.logHeat) / 100); ctx.stroke();
      }
      if (n.objective && n.exfilProgress > 0) {
        ctx.strokeStyle = n.exfilDone ? BASE_COLORS.emerald : this.accentColor; ctx.lineWidth = 3.2; ctx.shadowColor = BASE_COLORS.emerald; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 7, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n.exfilProgress) / n.exfilSize); ctx.stroke(); ctx.shadowBlur = 0;
      }
      if (n.task && n.task.type !== "exfil") {
        const frac = Math.min(1, n.task.progress / n.task.duration);
        ctx.strokeStyle = n.task.mode === "burst" ? BASE_COLORS.amber : BASE_COLORS.emerald; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      }

      ctx.fillStyle = n.owned ? "rgba(0, 42, 62, 0.92)" : "rgba(11, 18, 32, 0.94)";
      ctx.strokeStyle = stroke; ctx.lineWidth = selected ? 2.6 : 1.9;
      ctx.shadowColor = n.owned || isCanaryKnown || n.objective ? stroke : "transparent";
      ctx.shadowBlur = n.owned || n.objective ? 12 + bass * 8 : 0;

      ctx.beginPath();
      if (isCanaryKnown) {
        ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y + r * 0.85); ctx.lineTo(p.x - r, p.y + r * 0.85); ctx.closePath();
      } else if (n.type === "GATE" || n.type === "IAM") {
        ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath();
      } else if (n.objective) {
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI / 4) * i + Math.PI / 8;
          i === 0 ? ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r) : ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        }
        ctx.closePath();
      } else {
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          i === 0 ? ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r) : ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        }
        ctx.closePath();
      }
      ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;

      const V = window.GHOST_VECTORS;
      let drewSvg = false;
      if (V && V.nodes) {
        let iconKey = isCanaryKnown ? "CANARY" : n.locked ? "LOCKED" : n.objective ? "CORE" : n.reconned ? (V.nodes[n.type] ? n.type : "DB") : null;
        if (iconKey && V.nodes[iconKey]) {
          const sp = V.getSprite(`node_${iconKey}_${stroke}`, V.nodes[iconKey](stroke));
          if (sp && sp.complete && sp.naturalWidth > 0) {
            const isz = n.objective ? 24 : 20;
            ctx.drawImage(sp, p.x - isz / 2, p.y - isz / 2, isz, isz);
            drewSvg = true;
          }
        }
      }
      if (!drewSvg) {
        ctx.fillStyle = stroke; ctx.font = "700 9.5px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n.reconned ? `S${n.sec}` : "?", p.x, p.y);
      }

      ctx.fillStyle = selected ? "#ffffff" : BASE_COLORS.text;
      ctx.font = "600 10px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillText(n.label, p.x, p.y + r + 14);

      const deployedHere = this.op.agentsDeployed.filter((a) => a.nodeId === n.id);
      deployedHere.forEach((ag, idx) => {
        const meta = AGENT_TYPES[ag.type];
        const ang = this.time * 2.5 + (idx * Math.PI * 2) / deployedHere.length;
        const ox = p.x + Math.cos(ang) * (r + 14), oy = p.y + Math.sin(ang) * (r + 14);
        ctx.save();
        if (ag.suppressed > 0) ctx.globalAlpha = 0.35;
        const agSp = V && V.agents[ag.type] ? V.getSprite("ag_" + ag.type, V.agents[ag.type]) : null;
        if (agSp && agSp.complete && agSp.naturalWidth > 0) ctx.drawImage(agSp, ox - 8, oy - 8, 16, 16);
        else { ctx.fillStyle = meta.color; ctx.beginPath(); ctx.arc(ox, oy, 4.3, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });

      ctx.restore();
    }

    drawHunter(ctx, h) {
      const a = this.nodeScreenPos(this.op.nodeMap[h.fromId]), b = this.nodeScreenPos(this.op.nodeMap[h.toId]);
      const x = a.x + (b.x - a.x) * h.t, y = a.y + (b.y - a.y) * h.t;
      const frozen = this.op.empTimer > 0 || h.stunTimer > 0;
      const col = frozen ? BASE_COLORS.cyan : h.baitedNodeId ? BASE_COLORS.amber : h.role === "SENTINEL" ? "#ff7700" : BASE_COLORS.crimson;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(frozen ? 0 : this.time * 3.2);
      ctx.strokeStyle = col; ctx.fillStyle = frozen ? "rgba(0,240,255,0.25)" : "rgba(255,42,85,0.25)";
      ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = col; ctx.font = "700 8.8px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      const lbl = frozen ? `${h.id}:STUN` : h.baitedNodeId ? `${h.id}:BAIT` : `${h.role.slice(0, 4)}-${h.id}`;
      ctx.fillText(lbl, x, y - 14);
      ctx.restore();
    }

    loop(ts) {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      const fft = this.audio.getAudioMetrics();
      this.renderFftBars(fft);
      this.update(dt);
      if (this.view === "op") this.renderCanvas(fft);
      if (this.iceGame) this.renderIceModal(dt);
      requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.ghostEngine = new GhostEngine();
  });
})();
