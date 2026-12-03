class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private volume = 0.8; // Default master volume: 80%
  private muted = false;
  private lastTickTime = 0;
  private activeNodes: Set<AudioNode> = new Set();

  constructor() {
    this.volume = this.loadStoredVolume();
  }

  private loadStoredVolume(): number {
    if (typeof window === 'undefined') return 0.8;
    try {
      const raw = localStorage.getItem('rpf_audio_volume');
      if (raw !== null) {
        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          return parsed;
        }
      }
    } catch {
      // ignore localStorage access errors
    }
    return 0.8;
  }

  private hasUserActivation(): boolean {
    if (typeof navigator === 'undefined') return true;
    const nav = navigator as Navigator & {
      userActivation?: { hasBeenActive: boolean; isActive: boolean };
    };
    if (nav.userActivation) {
      return Boolean(nav.userActivation.hasBeenActive || nav.userActivation.isActive);
    }
    return true;
  }

  private initGraph(ctx: AudioContext) {
    this.ctx = ctx;
    const now = ctx.currentTime;

    // Dynamics Limiter / Compressor: guarantees clear, loud output without digital clipping or distortion at 100% volume
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-6, now); // Softly limits above -6 dBFS
    comp.knee.setValueAtTime(10, now);
    comp.ratio.setValueAtTime(4, now);
    comp.attack.setValueAtTime(0.003, now); // 3ms transient response
    comp.release.setValueAtTime(0.08, now);
    this.compressor = comp;

    // Master Gain: governs overall platform volume and strict mute silence
    const mg = ctx.createGain();
    const effectiveGain = this.muted ? 0 : this.volume;
    mg.gain.setValueAtTime(effectiveGain, now);
    this.masterGain = mg;

    // Signal chain: Individual Sound Generators -> Dynamics Compressor -> Master Gain -> Destination
    comp.connect(mg);
    mg.connect(ctx.destination);
  }

  /**
   * Call synchronously inside click/key user gesture handlers so AudioContext
   * starts cleanly before asynchronous animation ticks play.
   */
  unlock() {
    if (typeof window === 'undefined' || this.muted) return;
    if (!this.hasUserActivation()) return;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        this.initGraph(ctx);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // ignore audio initialization errors
    }
  }

  private ensureContext(): { ctx: AudioContext; dest: AudioNode } | null {
    if (typeof window === 'undefined' || this.muted) return null;
    try {
      if (!this.ctx) {
        if (!this.hasUserActivation()) return null;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();
        this.initGraph(ctx);
      }
      const activeCtx = this.ctx;
      if (!activeCtx) return null;
      if (activeCtx.state === 'suspended') {
        if (!this.hasUserActivation()) return null;
        void activeCtx.resume().catch(() => {});
        return null;
      }
      if (!this.compressor || !this.masterGain) {
        this.initGraph(activeCtx);
      }
      const targetDest = this.compressor || this.masterGain;
      return activeCtx.state === 'running' && targetDest
        ? { ctx: activeCtx, dest: targetDest }
        : null;
    } catch {
      return null;
    }
  }

  /** Get current master volume level (0.0 to 1.0, default 0.8) */
  getVolume(): number {
    return this.volume;
  }

  /** Set master volume level (0.0 to 1.0) and persist user preference */
  setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    this.volume = clamped;
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('rpf_audio_volume', clamped.toString());
      }
    } catch {
      // ignore storage errors
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, now);
      } catch {
        // ignore timing exceptions
      }
    }
  }

  /** Toggle or set mute mode. When muted, output is strictly 0.0 amplitude with all active oscillators terminated */
  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(muted ? 0 : this.volume, now);
      } catch {
        // ignore timing exceptions
      }
    }
    if (muted) {
      this.stopAll();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  /** Stop active audio nodes immediately on reset, navigation, or mute */
  stopAll() {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore already stopped nodes
      }
    });
    this.activeNodes.clear();
  }

  /**
   * Crisp, tactile tick when wheel pointer crosses a segment boundary.
   * Calibrated with higher harmonic presence and rate-limited to avoid distortion.
   */
  playTick(velocityRatio = 0.5) {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    // Rate limit ticks to minimum 25ms gap to avoid harsh clipping during high-speed spins
    if (now - this.lastTickTime < 0.025) return;
    this.lastTickTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const normVel = Math.min(1, Math.max(0, velocityRatio));
    const baseFreq = 720 + normVel * 360; // 720Hz - 1080Hz punchy tactile click
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.038);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now); // Preserves crisp mechanical transient while eliminating harshness

    const peakGain = 0.28 + normVel * 0.10; // Calibrated 0.28 - 0.38 amplitude (was 0.08)
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * Prominent, celebratory triad chime on winner reveal.
   * Balanced and warmed through dynamics compressor for punchy, distortion-free celebratory audio.
   */
  playWin() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, start);

      const noteDuration = i === notes.length - 1 ? 0.65 : 0.48;
      const peakGain = i === notes.length - 1 ? 0.32 : 0.26; // Prominent celebratory volume (was 0.09)

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, start + noteDuration);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + noteDuration + 0.02);
    });
  }

  /**
   * Clear confirmation chime (e.g. for copying, drawing, or locking resolutions).
   */
  playSuccess() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    [659.25, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, start);

      const peakGain = 0.24; // Calibrated from 0.07 to 0.24
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  /**
   * Seasonal celebration chime sequence for holiday countdowns and cards.
   */
  playFestiveCelebration() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51]; // E5, G5, B5, D6, E6
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);

      const peakGain = 0.22; // Calibrated from 0.08 to 0.22
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.44);
    });
  }

  /**
   * Realistic metallic coin toss ring and landing clink.
   */
  playCoin() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    [1720, 3080].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.18);

      const peakGain = i === 0 ? 0.28 : 0.16; // Calibrated from 0.08 / 0.04
      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(now);
      osc.stop(now + 0.40);
    });

    const landAt = now + 0.44;
    const tap = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(940, landAt);
    tap.frequency.exponentialRampToValueAtTime(320, landAt + 0.055);
    tapGain.gain.setValueAtTime(0.22, landAt); // Calibrated from 0.05
    tapGain.gain.exponentialRampToValueAtTime(0.001, landAt + 0.065);
    tap.connect(tapGain);
    tapGain.connect(dest);

    this.activeNodes.add(tap);
    tap.onended = () => this.activeNodes.delete(tap);

    tap.start(landAt);
    tap.stop(landAt + 0.07);
  }

  /**
   * Realistic tactile polyhedral dice tumble and settle clatter.
   */
  playDice() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const taps = [
      { t: 0.0, f: 440, g: 0.26 },
      { t: 0.06, f: 580, g: 0.24 },
      { t: 0.13, f: 400, g: 0.25 },
      { t: 0.22, f: 510, g: 0.21 },
      { t: 0.33, f: 330, g: 0.18 },
      { t: 0.44, f: 270, g: 0.15 },
    ]; // Calibrated from 0.025 - 0.065 up to audible 0.15 - 0.26

    taps.forEach(({ t, f, g }) => {
      const start = ctx.currentTime + t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(130, start + 0.034);
      gain.gain.setValueAtTime(g, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.040);
      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.044);
    });
  }

  /**
   * Mechanical lock click when each sequential slot machine reel stops.
   */
  playReelStop(reelIndex: number) {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 380 + reelIndex * 120;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.52, now + 0.07);

    gain.gain.setValueAtTime(0.30, now); // Calibrated from 0.09
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  /**
   * Crisp playing-card snap sound for card flipping and shuffles.
   */
  playCardFlip() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    gain.gain.setValueAtTime(0.26, now); // Calibrated from 0.065
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  /**
   * Warm upward shimmer when mystery box lid opens.
   */
  playBoxOpen() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    [440, 587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.26, t + 0.016); // Calibrated from 0.08
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(t);
      osc.stop(t + 0.30);
    });
  }
}

export const soundEngine = new SoundEngine();
