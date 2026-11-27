class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastTickTime = 0;
  private activeNodes: Set<AudioNode> = new Set();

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
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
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
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        if (!this.hasUserActivation()) return null;
        void this.ctx.resume().catch(() => {});
        return null;
      }
      if (!this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      return this.ctx.state === 'running' ? { ctx: this.ctx, dest: this.masterGain } : null;
    } catch {
      return null;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(muted ? 0 : 1, now);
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

  /** Stop active audio nodes on reset or navigation */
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

  /** Crisp woody tick when wheel pointer crosses a segment boundary (rate-limited to prevent distortion) */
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
    const baseFreq = 540 + Math.min(1, Math.max(0, velocityRatio)) * 300;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.03);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.034);
  }

  /** Refined celebratory triad chime on winner reveal */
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

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  /** Subtle success confirmation chime (e.g. for copying, drawing, or locking resolutions) */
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

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.07, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  /** Seasonal celebration chime sequence for holiday countdowns and cards */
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

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  /** Realistic metallic coin toss ring and subtle landing clink */
  playCoin() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    [1680, 2940].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, now + 0.16);

      gain.gain.setValueAtTime(i === 0 ? 0.08 : 0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(now);
      osc.stop(now + 0.35);
    });

    const landAt = now + 0.46;
    const tap = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(920, landAt);
    tap.frequency.exponentialRampToValueAtTime(340, landAt + 0.05);
    tapGain.gain.setValueAtTime(0.05, landAt);
    tapGain.gain.exponentialRampToValueAtTime(0.001, landAt + 0.06);
    tap.connect(tapGain);
    tapGain.connect(dest);

    this.activeNodes.add(tap);
    tap.onended = () => this.activeNodes.delete(tap);

    tap.start(landAt);
    tap.stop(landAt + 0.065);
  }

  /** Realistic tactile polyhedral dice tumble and settle clatter */
  playDice() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const taps = [
      { t: 0.0, f: 420, g: 0.065 },
      { t: 0.06, f: 560, g: 0.055 },
      { t: 0.13, f: 380, g: 0.06 },
      { t: 0.22, f: 490, g: 0.045 },
      { t: 0.33, f: 310, g: 0.038 },
      { t: 0.44, f: 260, g: 0.025 },
    ];

    taps.forEach(({ t, f, g }) => {
      const start = ctx.currentTime + t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(120, start + 0.032);
      gain.gain.setValueAtTime(g, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.038);
      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(start);
      osc.stop(start + 0.042);
    });
  }

  /** Mechanical lock click when each sequential slot machine reel stops */
  playReelStop(reelIndex: number) {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 360 + reelIndex * 110;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.065);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Crisp playing-card snap sound */
  playCardFlip() {
    const conn = this.ensureContext();
    if (!conn) return;
    const { ctx, dest } = conn;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.055);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(dest);

    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);

    osc.start(now);
    osc.stop(now + 0.065);
  }

  /** Warm upward shimmer when mystery box lid opens */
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
      gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(dest);

      this.activeNodes.add(osc);
      osc.onended = () => this.activeNodes.delete(osc);

      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}

export const soundEngine = new SoundEngine();
