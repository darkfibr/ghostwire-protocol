// GHOSTWIRE // PROTOCOL v4.0 — Adaptive 3-Track YuE2 OST Crossfader + Procedural WebAudio SFX + Android Haptics Bridge
// Seamlessly crossfades between 3 custom YuE2 cyberpunk soundtracks (Hub Noir -> Stealth Infil -> Active Trace)
// with zero-alloc FFT telemetry and clean mobile/Android visibilitychange suspend/resume.

window.GhostHaptics = {
  pulse(pattern = "tap") {
    if (window.AndroidHaptics && typeof window.AndroidHaptics.pulse === "function") {
      try {
        window.AndroidHaptics.pulse(pattern);
        return;
      } catch {
        // fallback below
      }
    }
    if (navigator && typeof navigator.vibrate === "function") {
      const map = {
        tap: 12,
        recon: [14, 24, 14],
        breach: [22, 30, 35],
        swarm: [12, 18, 12, 18, 22],
        emp: [45, 25, 65],
        canary: [70, 35, 70, 35, 90],
        trace: [40, 60, 40],
        heartbeat: 26,
        burn: [85, 30, 55],
        victory: [25, 40, 25, 40, 65],
      };
      try {
        navigator.vibrate(map[pattern] || 14);
      } catch {
        // ignore desktop browsers
      }
    }
  },
};

class GhostAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.44;
    this.ostMode = "yue2"; // 'yue2' | 'synth'
    this.mood = "hub"; // 'hub' | 'stealth' | 'trace'
    this.tension = 0; // 0 = hub/calm, 1 = stealth/elevated, 2 = active trace
    this.running = false;
    this.step = 0;
    this.timer = null;

    // Procedural synth fallback drone nodes
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneFilter = null;
    this.droneGain = null;

    // Adaptive 3-Track YuE2 OST deck (WebAudio AudioBufferSourceNode + live AnalyserNode FFT!)
    this.ostBuffers = {};
    this.ostSources = {};
    this.ostGains = {};
    this.ostReady = false;
    this.analyser = null;
    this.fftData = null;
    this._fftBars = new Float32Array(16);
    this._fftMetrics = { bass: 0, mid: 0, bars: this._fftBars };
    this._bgSuspended = false;

    // Clean Android APK & mobile browser background audio suspend/resume
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === "running") {
          this._bgSuspended = true;
          this.ctx.suspend().catch(() => {});
        }
      } else if (this._bgSuspended) {
        this._bgSuspended = false;
        if (!this.muted) this.ctx.resume().catch(() => {});
      }
    });
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      this._updateOstTargets();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.78;
    this.fftData = new Uint8Array(this.analyser.frequencyBinCount);

    this.master.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this._startDrone();
    this._startSequencer();
    this._initOstDeck();
    this.running = true;
  }

  getAudioMetrics() {
    if (!this.analyser || !this.fftData || this.muted || document.hidden || !this.ctx || this.ctx.state !== "running") {
      this._fftMetrics.bass = 0;
      this._fftMetrics.mid = 0;
      for (let i = 0; i < 16; i++) this._fftBars[i] = 0;
      return this._fftMetrics;
    }
    this.analyser.getByteFrequencyData(this.fftData);
    this._fftMetrics.bass = (this.fftData[0] + this.fftData[1] + this.fftData[2] + this.fftData[3]) / (4 * 255);
    this._fftMetrics.mid = (this.fftData[5] + this.fftData[6] + this.fftData[7] + this.fftData[8]) / (4 * 255);
    for (let i = 0; i < 16; i++) {
      this._fftBars[i] = (this.fftData[i] || 0) / 255;
    }
    return this._fftMetrics;
  }

  _initOstDeck() {
    const urls = {
      hub: "ost/ost_hub_noir.mp3?v=7",
      stealth: "ost/ost_stealth_infil.mp3?v=7",
      trace: "ost/ost_active_trace.mp3?v=7",
    };
    for (const [key, src] of Object.entries(urls)) {
      const g = this.ctx.createGain();
      g.gain.value = 0.0001;
      g.connect(this.master);
      this.ostGains[key] = g;

      fetch(src)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(res.status)))
        .then((buf) => this.ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.ostBuffers[key] = decoded;
          const node = this.ctx.createBufferSource();
          node.buffer = decoded;
          node.loop = true;
          node.connect(this.ostGains[key]);
          node.start(0);
          this.ostSources[key] = node;
          this.ostReady = true;
          this._updateOstTargets();
        })
        .catch(() => {
          // Procedural synth covers seamlessly if offline file missing
        });
    }
  }

  _updateOstTargets() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const on = !this.muted && this.ostMode === "yue2";
    const targets = {
      hub: on && this.mood === "hub" ? 0.85 : 0.0001,
      stealth: on && this.mood === "stealth" ? 0.88 : 0.0001,
      trace: on && this.mood === "trace" ? 1.0 : 0.0001,
    };
    for (const [k, g] of Object.entries(this.ostGains)) {
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(targets[k] || 0.0001, now, 0.35);
    }
    this._syncDroneGain();
  }

  setMood(mood) {
    if (mood === this.mood) return;
    this.mood = mood;
    this._updateOstTargets();
  }

  toggleOstMode() {
    this.ostMode = this.ostMode === "yue2" ? "synth" : "yue2";
    this._updateOstTargets();
    return this.ostMode;
  }

  _syncDroneGain() {
    if (!this.ctx || !this.droneGain) return;
    const t = this.ctx.currentTime;
    const usingYue2 = this.ostMode === "yue2" && this.ostReady && !this.muted;
    const base = usingYue2 ? 0.0001 : this.tension === 0 ? 0.07 : this.tension === 1 ? 0.1 : 0.135;
    this.droneGain.gain.setTargetAtTime(base, t, 0.25);
  }

  _startDrone() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.setValueAtTime(160, t);
    this.droneFilter.Q.setValueAtTime(3.2, t);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.06, t);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = "sawtooth";
    this.droneOsc1.frequency.setValueAtTime(55.0, t);

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = "triangle";
    this.droneOsc2.frequency.setValueAtTime(55.38, t);

    this.droneOsc1.connect(this.droneFilter);
    this.droneOsc2.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);

    this.droneOsc1.start(t);
    this.droneOsc2.start(t);
  }

  _startSequencer() {
    if (this.timer) clearInterval(this.timer);
    const bassCalm = [55, 0, 55, 0, 65.41, 0, 58.27, 0];
    const bassTense = [55, 55, 0, 65.41, 55, 0, 73.42, 58.27];
    const arpTrace = [220, 233.08, 293.66, 220, 329.63, 293.66, 233.08, 196];

    this.timer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const idx = this.step % 8;
      const usingYue2 = this.ostMode === "yue2" && this.ostReady;

      // Always pulse subtle Geiger trace radar + haptics during Active Trace!
      if (this.tension === 2 && (idx === 0 || idx === 4)) {
        this._playTone(1760, "sine", 0.032, 0.04, 3200);
        window.GhostHaptics.pulse("heartbeat");
      }

      // Procedural synth sequencer runs whenever in Synth mode or before YuE2 finishes loading
      if (!usingYue2) {
        if (this.tension === 0) {
          const f = bassCalm[idx];
          if (f && this.step % 2 === 0) this._playTone(f, "triangle", 0.28, 0.075, 220);
        } else if (this.tension === 1) {
          const f = bassTense[idx];
          if (f) this._playTone(f, "sawtooth", 0.16, 0.09, 440);
          if (idx % 2 === 1) this._playHihat(0.025, 0.028);
        } else {
          const f = bassTense[idx];
          if (f) this._playTone(f, "sawtooth", 0.12, 0.12, 860);
          this._playTone(arpTrace[idx], "square", 0.07, 0.036, 1700);
          if (idx % 2 === 0) this._playKick(0.16);
        }
      }
      this.step++;
    }, 235);
  }

  setTension(level) {
    const clamped = Math.max(0, Math.min(2, level));
    if (clamped === this.tension) return;
    this.tension = clamped;
    if (clamped === 2) this.setMood("trace");
    if (!this.ctx || !this.droneFilter) return;
    const t = this.ctx.currentTime;
    const cutoff = clamped === 0 ? 155 : clamped === 1 ? 330 : 660;
    this.droneFilter.frequency.exponentialRampToValueAtTime(cutoff, t + 0.38);
    this._syncDroneGain();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
    this._updateOstTargets();
    return this.muted;
  }

  _playTone(freq, type, dur, vol, filterFreq = 2400, freqEnd = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(filterFreq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _playKick(vol = 0.18) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(132, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.11);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  _playHihat(dur = 0.03, vol = 0.04) {
    if (!this.ctx || this.muted) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "highpass";
    flt.frequency.value = 6500;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start();
  }

  // ── Tactile Game SFX ───────────────────────────────────────────────────────
  click() {
    this.init();
    window.GhostHaptics.pulse("tap");
    this._playTone(880, "sine", 0.04, 0.075, 3000, 1220);
  }

  commsChirp() {
    this.init();
    this._playTone(1180, "sine", 0.055, 0.06, 3600, 1520);
    setTimeout(() => this._playTone(1560, "triangle", 0.08, 0.055, 3600, 1320), 65);
  }

  recon() {
    this.init();
    window.GhostHaptics.pulse("recon");
    this._playTone(520, "sine", 0.18, 0.11, 2400, 1040);
    setTimeout(() => this._playTone(1040, "sine", 0.22, 0.08, 2800, 1320), 90);
  }

  breachStart() {
    this.init();
    this._playTone(220, "sawtooth", 0.14, 0.1, 1200, 360);
  }

  breachSuccess() {
    this.init();
    window.GhostHaptics.pulse("breach");
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "triangle", 0.16, 0.11, 3200), i * 55);
    });
  }

  swarmDeploy() {
    this.init();
    window.GhostHaptics.pulse("swarm");
    [330, 495, 660, 990].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "sine", 0.2, 0.09, 3600, f * 1.12), i * 40);
    });
  }

  chaffPulse() {
    this.init();
    this._playHihat(0.14, 0.11);
    this._playTone(680, "square", 0.12, 0.07, 1600, 240);
  }

  scrubDone() {
    this.init();
    window.GhostHaptics.pulse("tap");
    this._playTone(720, "sine", 0.12, 0.09, 2600, 1440);
  }

  empBlast() {
    this.init();
    window.GhostHaptics.pulse("emp");
    this._playKick(0.28);
    this._playTone(980, "sawtooth", 0.38, 0.14, 2400, 62);
    this._playHihat(0.22, 0.14);
  }

  cloakShimmer() {
    this.init();
    window.GhostHaptics.pulse("swarm");
    [620, 740, 932, 1244].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "sine", 0.22, 0.07, 3000, f * 0.92), i * 45);
    });
  }

  injectSnap() {
    this.init();
    window.GhostHaptics.pulse("breach");
    this._playTone(300, "square", 0.09, 0.11, 2200, 1200);
    setTimeout(() => this._playTone(1200, "triangle", 0.14, 0.1, 3400, 1800), 70);
  }

  twistAlert() {
    this.init();
    window.GhostHaptics.pulse("trace");
    this._playTone(587.33, "sawtooth", 0.18, 0.12, 1800, 440);
    setTimeout(() => this._playTone(440, "sawtooth", 0.26, 0.13, 1600, 311.13), 170);
  }

  canaryTrip() {
    this.init();
    window.GhostHaptics.pulse("canary");
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this._playTone(940, "sawtooth", 0.12, 0.15, 2200, 420), i * 130);
    }
  }

  traceAlert() {
    this.init();
    window.GhostHaptics.pulse("trace");
    this._playKick(0.24);
    this._playTone(440, "sawtooth", 0.25, 0.14, 1800, 880);
    setTimeout(() => this._playTone(880, "sawtooth", 0.25, 0.14, 1800, 440), 180);
  }

  relayBurn() {
    this.init();
    window.GhostHaptics.pulse("burn");
    this._playKick(0.28);
    this._playHihat(0.32, 0.18);
    this._playTone(260, "sawtooth", 0.35, 0.16, 900, 48);
  }

  exfilTick(progress) {
    if (!this.ctx || this.muted) return;
    const base = 420 + progress * 680;
    this._playTone(base, "sine", 0.05, 0.045, 2600);
  }

  victory() {
    this.init();
    window.GhostHaptics.pulse("victory");
    this.setTension(0);
    this.setMood("hub");
    [440, 523.25, 659.25, 880, 1046.5].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "triangle", 0.34, 0.13, 3600), i * 75);
    });
  }

  jackInSwell() {
    this.init();
    window.GhostHaptics.pulse("breach");
    this._playKick(0.24);
    this._playTone(55, "sawtooth", 0.65, 0.14, 900, 110);
    [220, 329.63, 440, 659.25].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "triangle", 0.42, 0.095, 3400, f * 1.01), 70 + i * 65);
    });
  }

  crewCall() {
    this.init();
    window.GhostHaptics.pulse("swarm");
    this._playTone(440, "square", 0.08, 0.08, 2200, 880);
    setTimeout(() => this._playTone(880, "triangle", 0.14, 0.09, 3200, 1320), 80);
  }

  ddosRoar() {
    this.init();
    window.GhostHaptics.pulse("emp");
    this._playKick(0.26);
    this._playHihat(0.28, 0.15);
    this._playTone(180, "sawtooth", 0.42, 0.13, 1400, 72);
  }

  iceHit() {
    this.init();
    window.GhostHaptics.pulse("tap");
    this._playTone(980, "triangle", 0.09, 0.1, 3600, 1480);
  }

  iceMiss() {
    this.init();
    window.GhostHaptics.pulse("canary");
    this._playTone(190, "sawtooth", 0.18, 0.12, 900, 110);
  }

  iceCrack() {
    this.init();
    window.GhostHaptics.pulse("breach");
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "triangle", 0.16, 0.11, 3800), i * 42);
    });
  }

  extractReady() {
    this.init();
    window.GhostHaptics.pulse("victory");
    [659.25, 880, 1318.5].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "sine", 0.25, 0.1, 4000), i * 85);
    });
  }

  blackoutScrub() {
    this.init();
    window.GhostHaptics.pulse("swarm");
    [480, 720, 960, 1440].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "sine", 0.18, 0.085, 3600, f * 1.15), i * 38);
    });
  }

  siemDump() {
    this.init();
    window.GhostHaptics.pulse("breach");
    this._playKick(0.2);
    [880, 659.25, 523.25, 1046.5].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "triangle", 0.18, 0.1, 3400), i * 48);
    });
  }

  nyxJam() {
    this.init();
    window.GhostHaptics.pulse("emp");
    this._playTone(1320, "sawtooth", 0.16, 0.1, 2800, 320);
    setTimeout(() => this._playTone(660, "triangle", 0.2, 0.1, 3400, 1320), 90);
  }

  pauseToggle() {
    this.init();
    window.GhostHaptics.pulse("tap");
    this._playTone(540, "sine", 0.06, 0.07, 2200, 760);
  }

  busted() {
    this.init();
    window.GhostHaptics.pulse("canary");
    this.setTension(0);
    this.setMood("hub");
    [220, 185, 146.83, 110].forEach((f, i) => {
      setTimeout(() => this._playTone(f, "sawtooth", 0.32, 0.14, 700, f * 0.72), i * 110);
    });
  }
}

window.GhostAudio = GhostAudio;
