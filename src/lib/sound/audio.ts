class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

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
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // ignore audio initialization errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    try {
      if (!this.ctx) {
        if (!this.hasUserActivation()) return null;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        if (!this.hasUserActivation()) return null;
        void this.ctx.resume().catch(() => {});
        return null;
      }
      return this.ctx.state === 'running' ? this.ctx : null;
    } catch {
      return null;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  /** Crisp woody tick when wheel pointer crosses a segment boundary */
  playTick(velocityRatio = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = 580 + Math.min(1, Math.max(0, velocityRatio)) * 320;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.032);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  /** Refined celebratory triad chime on winner reveal */
  playWin() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  /** Realistic metallic coin toss ring and subtle landing clink */
  playCoin() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Dual harmonic metallic ring on flick
    [1680, 2940].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, now + 0.16);

      gain.gain.setValueAtTime(i === 0 ? 0.09 : 0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });

    // Subtle landing tap
    const landAt = now + 0.48;
    const tap = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(920, landAt);
    tap.frequency.exponentialRampToValueAtTime(340, landAt + 0.05);
    tapGain.gain.setValueAtTime(0.06, landAt);
    tapGain.gain.exponentialRampToValueAtTime(0.001, landAt + 0.06);
    tap.connect(tapGain);
    tapGain.connect(ctx.destination);
    tap.start(landAt);
    tap.stop(landAt + 0.065);
  }

  /** Realistic tactile polyhedral dice tumble and settle clatter */
  playDice() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const taps = [
      { t: 0.0, f: 420, g: 0.075 },
      { t: 0.06, f: 560, g: 0.065 },
      { t: 0.13, f: 380, g: 0.07 },
      { t: 0.22, f: 490, g: 0.055 },
      { t: 0.33, f: 310, g: 0.045 },
      { t: 0.44, f: 260, g: 0.03 },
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
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.042);
    });
  }

  /** Mechanical lock click when each sequential slot machine reel stops */
  playReelStop(reelIndex: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 360 + reelIndex * 110;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.065);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Crisp playing-card snap sound */
  playCardFlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Warm upward shimmer when mystery box lid opens */
  playBoxOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [440, 587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }
}

export const soundEngine = new SoundEngine();
