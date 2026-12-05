/**
 * Web Audio API Procedural Sound Engine for LagosExpress
 * Synthesizes Danfo air horn, engine revs, conductor door slap, coins, and sirens.
 */

class DanfoSoundEngine {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineSubGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private isMuted: boolean = false;
  private noiseBufferCache: Map<string, AudioBuffer> = new Map();
  private pendingTimers: Set<number> = new Set();
  private lastEngineUpdateMs: number = 0;
  private lastEngineSpeed: number = -1;
  private lastEngineGear: string = '';
  private lastSfxTimestamps: Record<string, number> = {};

  private shouldThrottleSfx(key: string, minIntervalMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastSfxTimestamps[key] || 0;
    if (now - last < minIntervalMs) return true;
    this.lastSfxTimestamps[key] = now;
    return false;
  }

  private scheduleSafeTimeout(fn: () => void, delayMs: number) {
    if (typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      this.pendingTimers.delete(id);
      if (!this.ctx || this.ctx.state === 'closed') return;
      try {
        fn();
      } catch {}
    }, delayMs);
    this.pendingTimers.add(id);
  }

  private clearPendingTimers() {
    for (const id of this.pendingTimers) {
      clearTimeout(id);
    }
    this.pendingTimers.clear();
  }

  private autoDisconnect(source: AudioScheduledSourceNode, ...nodes: AudioNode[]) {
    source.onended = () => {
      try {
        source.disconnect();
        for (const n of nodes) {
          n.disconnect();
        }
      } catch {}
    };
  }

  private hasActiveCtx(): boolean {
    return Boolean(this.ctx && this.ctx.state !== 'closed');
  }

  private getNoiseBuffer(key: string, durationSec: number, shapeFn: (i: number, sr: number, len: number) => number): AudioBuffer | null {
    if (!this.hasActiveCtx() || !this.ctx) return null;
    const cacheKey = `${key}:${this.ctx.sampleRate}`;
    const existing = this.noiseBufferCache.get(cacheKey);
    if (existing) return existing;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * durationSec));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = shapeFn(i, this.ctx.sampleRate, len);
    }
    this.noiseBufferCache.set(cacheKey, buffer);
    return buffer;
  }

  private initCtx() {
    try {
      if (this.ctx && this.ctx.state === 'closed') {
        this.ctx = null;
        this.engineOsc = null;
        this.engineSubOsc = null;
        this.engineSubGain = null;
        this.engineFilter = null;
        this.engineGain = null;
        this.noiseBufferCache.clear();
      }
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (typeof AudioCtxClass !== 'function') return;
        this.ctx = new AudioCtxClass();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      this.ctx = null;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.clearPendingTimers();
      if (this.engineGain && this.hasActiveCtx() && this.ctx) {
        try {
          this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } catch {}
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Dual-tone resonant air horn (Authentic Lagos Danfo "POMM-POMM")
   */
  public playHorn(isMusical: boolean = false) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    
    if (isMusical) {
      // 3-Tone Musical fanfare horn: F4 -> A4 -> C5 -> F5
      const notes = [349.23, 440.0, 523.25, 698.46];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const noteTime = t + idx * 0.09;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, noteTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, noteTime);

        gain.gain.setValueAtTime(0.25, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.18);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        this.autoDisconnect(osc, filter, gain);

        osc.start(noteTime);
        osc.stop(noteTime + 0.20);
      });
      return;
    }

    // Authentic resonant dual air-horn tone: Low F#3 (185 Hz) & C#4 (277 Hz)
    const playAirHornBurst = (startTime: number, duration: number) => {
      if (!this.ctx) return;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const osc3 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc3.type = 'triangle'; // Sub harmonic depth

      osc1.frequency.setValueAtTime(220, startTime); // A3
      osc2.frequency.setValueAtTime(277.18, startTime); // C#4
      osc3.frequency.setValueAtTime(110, startTime); // Sub A2 bass punch

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, startTime);
      filter.Q.setValueAtTime(2.5, startTime);

      gain.gain.setValueAtTime(0.01, startTime);
      gain.gain.linearRampToValueAtTime(0.35, startTime + 0.02); // crisp air valve punch
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc1, filter, gain);
      this.autoDisconnect(osc2);
      this.autoDisconnect(osc3);

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);

      osc1.stop(startTime + duration + 0.02);
      osc2.stop(startTime + duration + 0.02);
      osc3.stop(startTime + duration + 0.02);
    };

    // First burst
    playAirHornBurst(t, 0.22);

    // Follow-up second blast ("PON-PON!")
    this.scheduleSafeTimeout(() => {
      if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
      playAirHornBurst(this.ctx.currentTime, 0.26);
    }, 160);
  }

  /**
   * Police & LASTMA Emergency Patrol / Tow Siren (Authentic dual-pitch wail)
   */
  public playSiren(isYelp: boolean = false) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    const lowFreq = isYelp ? 650 : 440;
    const highFreq = isYelp ? 980 : 880;

    osc.frequency.setValueAtTime(lowFreq, t);
    osc.frequency.linearRampToValueAtTime(highFreq, t + 0.35);
    osc.frequency.linearRampToValueAtTime(lowFreq, t + 0.7);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.9);
  }

  /**
   * Bus rear boot door lifting up or closing ("KPAA-CHUCK")
   */
  public playBootDoorSound(isOpen: boolean) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isOpen ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isOpen ? 180 : 90, t);
    osc.frequency.exponentialRampToValueAtTime(isOpen ? 340 : 45, t + 0.15);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Windshield wiper sweep squeak across glass
   */
  public playWiperSweep() {
    if (this.isMuted || this.shouldThrottleSfx('wiper', 280)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.linearRampToValueAtTime(320, t + 0.2);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, t);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, filter, gain);

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Pothole heavy thud and suspension rattle ("GBUUUM!")
   */
  public playPotholeThud() {
    if (this.isMuted || this.shouldThrottleSfx('thud', 140)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(75, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.25);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.3);
  }

  /**
   * Water puddle splash for flood roads
   */
  public playSplash() {
    if (this.isMuted || this.shouldThrottleSfx('splash', 140)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const buffer = this.getNoiseBuffer('splash', 0.2, (i, _sr, len) => (Math.random() * 2 - 1) * Math.sin(Math.PI * (i / len)));
    if (!buffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(noise, filter, gain);

    noise.start(t);
    noise.stop(t + 0.22);
  }

  /**
   * Mechanical upgrade installation fanfare
   */
  public playUpgradeChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx) return;
      const noteTime = t + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, noteTime);
      gain.gain.setValueAtTime(0.18, noteTime);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, gain);
      osc.start(noteTime);
      osc.stop(noteTime + 0.28);
    });
  }

  /**
   * Conductor slap against the side of the yellow bus ("GBAM-GBAM!")
   */
  public playDoorSlap() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noise = this.ctx.createBufferSource();
    const buffer = this.getNoiseBuffer('slap1', 0.1, (i, sr) => (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.02)));
    if (!buffer) return;
    noise.buffer = buffer;

    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.1);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    noise.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);
    this.autoDisconnect(noise);

    osc.start(t);
    noise.start(t);
    osc.stop(t + 0.12);
    noise.stop(t + 0.12);

    // Double slap for authentic Lagos rhythm
    this.scheduleSafeTimeout(() => {
      if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
      const t2 = this.ctx.currentTime;
      const osc2 = this.ctx.createOscillator();
      const noise2 = this.ctx.createBufferSource();
      const buffer2 = this.getNoiseBuffer('slap2', 0.08, (i, sr) => (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.02)));
      if (!buffer2) return;
      noise2.buffer = buffer2;

      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(130, t2);
      osc2.frequency.exponentialRampToValueAtTime(35, t2 + 0.09);

      gain2.gain.setValueAtTime(0.3, t2);
      gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.1);

      osc2.connect(gain2);
      noise2.connect(gain2);
      gain2.connect(this.ctx.destination);
      this.autoDisconnect(osc2, gain2);
      this.autoDisconnect(noise2);

      osc2.start(t2);
      noise2.start(t2);
      osc2.stop(t2 + 0.1);
      noise2.stop(t2 + 0.1);
    }, 110);
  }

  /**
   * Danfo heavy sliding metal door rumble and latch click ("CH-KLUNK!")
   */
  public playDoorSlide(isOpen: boolean) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.hasActiveCtx() || !this.ctx) return;

    const t = this.ctx.currentTime;
    
    // 1. Sliding roller rumble
    const buffer = this.getNoiseBuffer('doorSlide', 0.28, (i, _sr, len) => (Math.random() * 2 - 1) * Math.sin(Math.PI * (i / len)));
    if (!buffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isOpen ? 450 : 350, t);
    filter.Q.setValueAtTime(3, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.26);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(noise, filter, gain);
    noise.start(t);
    noise.stop(t + 0.28);

    // 2. Heavy metal latch clunk
    this.scheduleSafeTimeout(() => {
      if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
      const tLatch = this.ctx.currentTime;
      const clunkOsc = this.ctx.createOscillator();
      const clunkGain = this.ctx.createGain();
      clunkOsc.type = 'triangle';
      clunkOsc.frequency.setValueAtTime(isOpen ? 110 : 85, tLatch);
      clunkOsc.frequency.exponentialRampToValueAtTime(30, tLatch + 0.08);

      clunkGain.gain.setValueAtTime(0.4, tLatch);
      clunkGain.gain.exponentialRampToValueAtTime(0.001, tLatch + 0.09);

      clunkOsc.connect(clunkGain);
      clunkGain.connect(this.ctx.destination);
      this.autoDisconnect(clunkOsc, clunkGain);
      clunkOsc.start(tLatch);
      clunkOsc.stop(tLatch + 0.1);
    }, 180);
  }

  /**
   * Heavy air brake pressure release hiss ("PSSSHHH-T!")
   */
  public playAirBrakeHiss() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.hasActiveCtx() || !this.ctx) return;

    const t = this.ctx.currentTime;
    const buffer = this.getNoiseBuffer('airBrake', 0.35, (i, sr) => (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.15)));
    if (!buffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(noise, filter, gain);

    noise.start(t);
    noise.stop(t + 0.35);
  }

  /**
   * Passenger boarding footsteps and fare payment
   */
  public playPassengerBoarding() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.hasActiveCtx() || !this.ctx) return;

    this.playFootstep();
    this.scheduleSafeTimeout(() => {
      if (!this.isMuted) this.playCoin();
    }, 120);
  }

  /**
   * Industrial truck / Danfo reverse warning beep ("BEEP... BEEP...")
   * Clean single resonant chirp with smooth envelopes (no harsh clipping)
   */
  public playReverseBeep() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, t); // C6 clean chime

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.02);
    gain.gain.setValueAtTime(0.07, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.15);
  }

  /**
   * Mechanical gear shifter clunk when engaging Reverse ('R')
   */
  public playReverseGearEngaged() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.09);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, t);

    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, filter, gain);

    osc.start(t);
    osc.stop(t + 0.14);
  }

  /**
   * Gear shifter clunk when changing gears (P -> R -> N -> D)
   */
  public playGearShift() {
    this.playReverseGearEngaged();
  }

  /**
   * Coin / Cash chime when fares are collected
   */
  public playCoin() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, t); // B5
    osc.frequency.setValueAtTime(1318.51, t + 0.06); // E6

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Brake screech sound
   */
  public playBrake() {
    if (this.isMuted || this.shouldThrottleSfx('brake', 160)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.2);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.22);
  }

  /**
   * Bump or crash sound on obstacle impact
   */
  public playCrash() {
    if (this.isMuted || this.shouldThrottleSfx('crash', 140)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.exponentialRampToValueAtTime(25, t + 0.25);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);

    osc.start(t);
    osc.stop(t + 0.3);
  }

  private isEngineRunningState: boolean = false;

  /**
   * Warm, lowpass-filtered procedural engine tone based on speed (km/h) and gear.
   * Uses smooth triangle + sub-sine harmonics through a dynamic lowpass filter so it never buzzes harshly.
   */
  public updateEngine(speedKmH: number, gear: string = 'D') {
    if (this.isMuted || !this.isEngineRunningState) {
      if (this.engineGain && this.hasActiveCtx() && this.ctx) {
        try {
          this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
        } catch {}
      }
      return;
    }
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const roundedSpeed = Math.round(speedKmH);
    if (
      nowMs - this.lastEngineUpdateMs < 65 &&
      gear === this.lastEngineGear &&
      Math.abs(roundedSpeed - this.lastEngineSpeed) < 2 &&
      this.engineOsc
    ) {
      return;
    }
    this.lastEngineUpdateMs = nowMs;
    this.lastEngineSpeed = roundedSpeed;
    this.lastEngineGear = gear;

    this.initCtx();
    if (!this.hasActiveCtx() || !this.ctx || this.ctx.state !== 'running') return;

    try {
      if (!this.engineOsc || !this.engineFilter || !this.engineGain) {
        this.engineOsc = this.ctx.createOscillator();
        this.engineSubOsc = this.ctx.createOscillator();
        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineGain = this.ctx.createGain();
        this.engineSubGain = this.ctx.createGain();

        this.engineOsc.type = 'triangle';
        this.engineSubOsc.type = 'sine';
        this.engineOsc.frequency.setValueAtTime(46, this.ctx.currentTime);
        this.engineSubOsc.frequency.setValueAtTime(28, this.ctx.currentTime);

        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(160, this.ctx.currentTime);
        this.engineFilter.Q.value = 0.7;

        this.engineSubGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
        this.engineGain.gain.setValueAtTime(0.012, this.ctx.currentTime);

        this.engineOsc.connect(this.engineFilter);
        this.engineSubOsc.connect(this.engineSubGain);
        this.engineSubGain.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);

        this.engineOsc.start();
        this.engineSubOsc.start();
      }

      if (this.engineOsc && this.engineSubOsc && this.engineFilter && this.engineGain) {
        const t = this.ctx.currentTime;
        const normSpeed = Math.max(0, Math.min(130, speedKmH));
        if (gear === 'R') {
          const reverseFreq = 44 + Math.min(20, (normSpeed / 25) * 18);
          const reverseVol = 0.018 + Math.min(0.016, (normSpeed / 25) * 0.014);
          this.engineOsc.frequency.setTargetAtTime(reverseFreq, t, 0.08);
          this.engineSubOsc.frequency.setTargetAtTime(reverseFreq * 0.52, t, 0.08);
          this.engineFilter.frequency.setTargetAtTime(150 + normSpeed * 1.5, t, 0.08);
          this.engineGain.gain.setTargetAtTime(reverseVol, t, 0.08);
        } else if (gear === 'N' || gear === 'P') {
          this.engineOsc.frequency.setTargetAtTime(42, t, 0.1);
          this.engineSubOsc.frequency.setTargetAtTime(24, t, 0.1);
          this.engineFilter.frequency.setTargetAtTime(135, t, 0.1);
          this.engineGain.gain.setTargetAtTime(0.012, t, 0.1);
        } else {
          const gearBand = normSpeed < 24 ? normSpeed / 24 : normSpeed < 52 ? (normSpeed - 20) / 32 : normSpeed < 84 ? (normSpeed - 48) / 36 : (normSpeed - 78) / 52;
          const rpmRatio = Math.max(0, Math.min(1, gearBand));
          const targetFreq = 44 + rpmRatio * 46 + (normSpeed / 130) * 12;
          const targetCutoff = 145 + rpmRatio * 115 + (normSpeed / 130) * 40;
          const targetVol = 0.014 + rpmRatio * 0.018 + (normSpeed / 130) * 0.01;
          this.engineOsc.frequency.setTargetAtTime(targetFreq, t, 0.07);
          this.engineSubOsc.frequency.setTargetAtTime(targetFreq * 0.5, t, 0.07);
          this.engineFilter.frequency.setTargetAtTime(targetCutoff, t, 0.07);
          this.engineGain.gain.setTargetAtTime(targetVol, t, 0.07);
        }
      }
    } catch {}
  }

  public stopEngine() {
    this.isEngineRunningState = false;
    this.clearPendingTimers();
    if (this.engineGain && this.hasActiveCtx() && this.ctx) {
      try {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      } catch {}
    }
  }

  /**
   * Dead starter / ignition relay mechanical click when engine is off
   */
  public playStarterDeadClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(650, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  /**
   * Conductor / Agbero gate whistle when rolling out of the motor park gate
   */
  public playParkExitWhistle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Dual tone metal referee/marshall whistle
    [2400, 2850].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.setValueAtTime(freq + 150, t + 0.1);
      osc.frequency.setValueAtTime(freq - 80, t + 0.22);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.setValueAtTime(0.25, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38 + idx * 0.05);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      this.autoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  /**
   * Diesel starter motor crank and engine ignition roar
   */
  public playEngineIgnition(turnOn: boolean = true) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    if (turnOn) {
      this.isEngineRunningState = true;

      // 0. Soft key-turn ignition relay click
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(720, t);
      clickOsc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
      clickGain.gain.setValueAtTime(0.18, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      this.autoDisconnect(clickOsc, clickGain);
      clickOsc.start(t);
      clickOsc.stop(t + 0.05);

      // 1. Gentle starter motor spin (filtered triangle)
      const starterOsc = this.ctx.createOscillator();
      const starterFilter = this.ctx.createBiquadFilter();
      const starterGain = this.ctx.createGain();
      starterOsc.type = 'triangle';
      starterOsc.frequency.setValueAtTime(165, t + 0.04);
      starterOsc.frequency.linearRampToValueAtTime(240, t + 0.42);
      starterFilter.type = 'lowpass';
      starterFilter.frequency.setValueAtTime(480, t + 0.04);
      starterGain.gain.setValueAtTime(0.045, t + 0.04);
      starterGain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      starterOsc.connect(starterFilter);
      starterFilter.connect(starterGain);
      starterGain.connect(this.ctx.destination);
      this.autoDisconnect(starterOsc, starterFilter, starterGain);
      starterOsc.start(t + 0.04);
      starterOsc.stop(t + 0.48);

      // 2. 4 warm diesel compression thumps
      for (let i = 0; i < 4; i++) {
        const ct = t + 0.05 + i * 0.1;
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(110 - i * 4, ct);
        osc.frequency.exponentialRampToValueAtTime(38, ct + 0.08);
        sub.frequency.setValueAtTime(64, ct);
        sub.frequency.exponentialRampToValueAtTime(28, ct + 0.08);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, ct);

        gain.gain.setValueAtTime(0.14, ct);
        gain.gain.exponentialRampToValueAtTime(0.004, ct + 0.09);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        this.autoDisconnect(osc, filter, gain);
        this.autoDisconnect(sub);

        osc.start(ct);
        sub.start(ct);
        osc.stop(ct + 0.095);
        sub.stop(ct + 0.095);
      }

      // 3. Smooth engine catch & settle into quiet warm idle
      const catchTime = t + 0.46;
      const roar = this.ctx.createOscillator();
      const roarSub = this.ctx.createOscillator();
      const roarFilter = this.ctx.createBiquadFilter();
      const roarGain = this.ctx.createGain();

      roar.type = 'triangle';
      roarSub.type = 'sine';

      roar.frequency.setValueAtTime(48, catchTime);
      roar.frequency.exponentialRampToValueAtTime(115, catchTime + 0.18);
      roar.frequency.exponentialRampToValueAtTime(44, catchTime + 0.65);

      roarSub.frequency.setValueAtTime(28, catchTime);
      roarSub.frequency.exponentialRampToValueAtTime(60, catchTime + 0.18);
      roarSub.frequency.exponentialRampToValueAtTime(24, catchTime + 0.65);

      roarFilter.type = 'lowpass';
      roarFilter.frequency.setValueAtTime(420, catchTime);
      roarFilter.frequency.linearRampToValueAtTime(160, catchTime + 0.65);

      roarGain.gain.setValueAtTime(0.16, catchTime);
      roarGain.gain.exponentialRampToValueAtTime(0.018, catchTime + 0.68);

      roar.connect(roarFilter);
      roarSub.connect(roarFilter);
      roarFilter.connect(roarGain);
      roarGain.connect(this.ctx.destination);
      this.autoDisconnect(roar, roarFilter, roarGain);
      this.autoDisconnect(roarSub);

      roar.start(catchTime);
      roarSub.start(catchTime);
      roar.stop(catchTime + 0.72);
      roarSub.stop(catchTime + 0.72);

      // Start continuous idling engine sound right after
      this.scheduleSafeTimeout(() => {
        if (!this.isMuted && this.isEngineRunningState) {
          this.updateEngine(0);
        }
      }, 680);
    } else {
      this.isEngineRunningState = false;
      this.stopEngine();

      // Gentle filtered engine shutdown
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(52, t);
      osc.frequency.exponentialRampToValueAtTime(18, t + 0.32);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, filter, gain);
      osc.start(t);
      osc.stop(t + 0.36);
      this.stopEngine();
    }
  }

  /**
   * Walking footstep on asphalt
   */
  public playFootstep() {
    if (this.isMuted || this.shouldThrottleSfx('footstep', 120)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(85, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.06);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  /**
   * Danfo sliding door clack (eject / enter vehicle)
   */
  public playDoorOpenClose() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    this.autoDisconnect(osc, gain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  /**
   * Nigerian Bank Security Mantrap Door Buzz & Electronic Pod Chime
   * ("BZZZT-CLICK! DING! Please step into the security booth one at a time")
   */
  public playBankDoorMantrap() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;

    // 1. Electronic magnetic lock buzz (120Hz hum)
    const buzzOsc = this.ctx.createOscillator();
    const buzzGain = this.ctx.createGain();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.setValueAtTime(120, t);
    buzzGain.gain.setValueAtTime(0.14, t);
    buzzGain.gain.exponentialRampToValueAtTime(0.005, t + 0.32);
    buzzOsc.connect(buzzGain);
    buzzGain.connect(this.ctx.destination);
    this.autoDisconnect(buzzOsc, buzzGain);
    buzzOsc.start(t);
    buzzOsc.stop(t + 0.34);

    // 2. Heavy glass air-lock solenoid click
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(920, t + 0.34);
    clickOsc.frequency.exponentialRampToValueAtTime(180, t + 0.42);
    clickGain.gain.setValueAtTime(0.25, t + 0.34);
    clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    clickOsc.connect(clickGain);
    clickGain.connect(this.ctx.destination);
    this.autoDisconnect(clickOsc, clickGain);
    clickOsc.start(t + 0.34);
    clickOsc.stop(t + 0.45);

    // 3. Mantrap overhead sensor high chime (C6 -> G5)
    [1046.5, 783.99].forEach((freq, idx) => {
      if (!this.ctx) return;
      const start = t + 0.46 + idx * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, gain);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  /**
   * Authentic Nigerian Banking Hall Queue Management System (QMS) Bell Chime & Voice Call
   * Synthesizes the classic 3-tone resonant chime ("DING - DONG - DING!") heard in
   * Zenith / GTBank / Access / FirstBank halls when calling the next queue token.
   */
  public playBankQueueChime(ticketCode?: string, counterNumber?: number, speakVoice: boolean = true) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // Classic 3-tone QMS bell triad: G5 (783.99 Hz) -> E5 (659.25 Hz) -> C5 (523.25 Hz)
    const chimeNotes = [
      { freq: 783.99, offset: 0.0, duration: 0.55 },
      { freq: 659.25, offset: 0.28, duration: 0.55 },
      { freq: 523.25, offset: 0.56, duration: 0.85 },
    ];

    chimeNotes.forEach((note) => {
      if (!this.ctx) return;
      const start = t + note.offset;

      // Fundamental sine bell
      const osc = this.ctx.createOscillator();
      // Metallic bell overtone (2.0x harmonic)
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, start);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(note.freq * 2, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.28, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + note.duration);

      harmGain.gain.setValueAtTime(0.08, start);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration * 0.5);

      osc.connect(gain);
      harmonic.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, gain);
      this.autoDisconnect(harmonic, harmGain);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + note.duration + 0.02);
      harmonic.stop(start + note.duration + 0.02);
    });

    // Optional automated QMS voice callout right after the 3-tone bell chime
    if (speakVoice && ticketCode && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.scheduleSafeTimeout(() => {
        if (this.isMuted) return;
        try {
          window.speechSynthesis.cancel();
          const formattedTicket = ticketCode.replace('-', ' ');
          const utterance = new SpeechSynthesisUtterance(
            `Ticket number ${formattedTicket}, please proceed to Counter ${counterNumber || 2}.`
          );
          utterance.rate = 0.96;
          utterance.pitch = 1.05;
          utterance.volume = 0.85;
          window.speechSynthesis.speak(utterance);
        } catch {
          // Ignore if browser blocks speechSynthesis
        }
      }, 920);
    }
  }

  /**
   * High-Speed Nigerian Bank Tabletop Naira Note Counting Machine ("FRRRRRRRRR-ZT! BEEP!")
   * Simulates a bundle of 100 Naira notes fluttering rapidly through the bill counter roller.
   */
  public playBankCashCounter() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const notesToCount = 24; // 24 rapid paper snaps over 0.72s

    const sharedPaperSnapBuf = this.getNoiseBuffer('billSnap', 0.018, (j, sr) => (Math.random() * 2 - 1) * Math.exp(-j / (sr * 0.005)));
    for (let i = 0; i < notesToCount; i++) {
      const noteTime = t + i * 0.028;

      if (!sharedPaperSnapBuf) continue;
      const noise = this.ctx.createBufferSource();
      noise.buffer = sharedPaperSnapBuf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1950 + (i % 3) * 120, noteTime);
      filter.Q.setValueAtTime(2.5, noteTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22, noteTime);
      gain.gain.exponentialRampToValueAtTime(0.01, noteTime + 0.017);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(noise, filter, gain);

      noise.start(noteTime);
      noise.stop(noteTime + 0.018);
    }

    // Motor whirring undertone during counting
    const motorOsc = this.ctx.createOscillator();
    const motorGain = this.ctx.createGain();
    motorOsc.type = 'sawtooth';
    motorOsc.frequency.setValueAtTime(145, t);
    motorOsc.frequency.linearRampToValueAtTime(185, t + 0.68);
    motorGain.gain.setValueAtTime(0.06, t);
    motorGain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    motorOsc.connect(motorGain);
    motorGain.connect(this.ctx.destination);
    this.autoDisconnect(motorOsc, motorGain);
    motorOsc.start(t);
    motorOsc.stop(t + 0.73);

    // Crisp digital "100 NOTES COMPLETE" BEEP at the end of the bundle
    const beepTime = t + 0.74;
    const beepOsc = this.ctx.createOscillator();
    const beepGain = this.ctx.createGain();
    beepOsc.type = 'sine';
    beepOsc.frequency.setValueAtTime(2450, beepTime);
    beepGain.gain.setValueAtTime(0.2, beepTime);
    beepGain.gain.exponentialRampToValueAtTime(0.001, beepTime + 0.14);
    beepOsc.connect(beepGain);
    beepGain.connect(this.ctx.destination);
    this.autoDisconnect(beepOsc, beepGain);
    beepOsc.start(beepTime);
    beepOsc.stop(beepTime + 0.15);
  }

  /**
   * Bank Teller Heavy Metal & Rubber Stamp ("KPAA-THUD! KPAA-THUD!")
   */
  public playBankTellerStamp() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      if (!this.ctx) return;
      const st = t + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, st);
      osc.frequency.exponentialRampToValueAtTime(38, st + 0.09);
      gain.gain.setValueAtTime(0.35, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, gain);
      osc.start(st);
      osc.stop(st + 0.12);
    });
  }

  /**
   * Roadside POS Terminal Beep & Thermal Receipt Printer Tear ("BEEP-BEEP! ZZZT!")
   */
  public playPosBeep(isApproved: boolean = true) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    if (isApproved) {
      // Crisp double POS approval beep (2700 Hz)
      [0, 0.11].forEach((offset) => {
        if (!this.ctx) return;
        const bt = t + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(2700, bt);
        gain.gain.setValueAtTime(0.12, bt);
        gain.gain.exponentialRampToValueAtTime(0.001, bt + 0.075);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        this.autoDisconnect(osc, gain);
        osc.start(bt);
        osc.stop(bt + 0.08);
      });

      // Thermal paper feed buzz
      const feedTime = t + 0.24;
      const feedOsc = this.ctx.createOscillator();
      const feedGain = this.ctx.createGain();
      feedOsc.type = 'sawtooth';
      feedOsc.frequency.setValueAtTime(320, feedTime);
      feedOsc.frequency.linearRampToValueAtTime(380, feedTime + 0.22);
      feedGain.gain.setValueAtTime(0.08, feedTime);
      feedGain.gain.exponentialRampToValueAtTime(0.001, feedTime + 0.24);
      feedOsc.connect(feedGain);
      feedGain.connect(this.ctx.destination);
      this.autoDisconnect(feedOsc, feedGain);
      feedOsc.start(feedTime);
      feedOsc.stop(feedTime + 0.25);
    } else {
      // Declined / Over ₦100k limit low error buzz
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.setValueAtTime(150, t + 0.15);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.36);
    }
  }

  /**
   * Conductor Megaphone Callout ("OYA-OYA! ENTER WITH YOUR CHANGE!")
   */
  public playConductorShout() {
    if (this.isMuted || this.shouldThrottleSfx('shout', 220)) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const syllables = [
      { offset: 0.0, fStart: 290, fEnd: 390, dur: 0.14 },
      { offset: 0.16, fStart: 360, fEnd: 460, dur: 0.15 },
      { offset: 0.34, fStart: 420, fEnd: 320, dur: 0.22 },
    ];

    syllables.forEach((syl) => {
      if (!this.ctx) return;
      const st = t + syl.offset;
      const osc = this.ctx.createOscillator();
      const formant = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(syl.fStart, st);
      osc.frequency.exponentialRampToValueAtTime(syl.fEnd, st + syl.dur);

      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1150, st);
      formant.Q.setValueAtTime(2.8, st);

      gain.gain.setValueAtTime(0.01, st);
      gain.gain.linearRampToValueAtTime(0.24, st + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, st + syl.dur);

      osc.connect(formant);
      formant.connect(gain);
      gain.connect(this.ctx.destination);
      this.autoDisconnect(osc, formant, gain);

      osc.start(st);
      osc.stop(st + syl.dur + 0.02);
    });
  }
}

export const soundEngine = new DanfoSoundEngine();

