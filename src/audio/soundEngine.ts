/**
 * Web Audio API Procedural Sound Engine for LagosExpress
 * Synthesizes Danfo air horn, engine revs, conductor door slap, coins, and sirens.
 */

import { isElectricVehicleId, isThreeWheelerId } from '../game/dealershipData';

export interface EngineIgnitionOptions {
  vehicleId?: string;
  fuelPercent?: number;
  healthPercent?: number;
}

class DanfoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterVolume: number = 0.9;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineSubGain: GainNode | null = null;
  private engineLfoOsc: OscillatorNode | null = null;
  private engineLfoGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private activeVehicleId: string = 'RUSTIC_VAN';
  private isMuted: boolean = false;
  private hasUserUnlocked: boolean = false;
  private visibilityListenerBound: boolean = false;
  private muteListeners: Set<(muted: boolean) => void> = new Set();
  private noiseBufferCache: Map<string, AudioBuffer> = new Map();
  private pendingTimers: Set<number> = new Set();
  private engineStopCleanupTimer: number | null = null;
  private chaseSirenTimer: number | null = null;
  private lastEngineUpdateMs: number = 0;
  private lastEngineSpeed: number = -1;
  private lastEngineGear: string = '';
  private lastEngineRevving: boolean = false;
  private lastEngineVehicleId: string = '';
  private lastSfxTimestamps: Record<string, number> = {};
  private homeGenOsc: OscillatorNode | null = null;
  private homeGenLfo: OscillatorNode | null = null;
  private homeGenLfoGain: GainNode | null = null;
  private homeGenGain: GainNode | null = null;

  constructor() {
    this.bindVisibilityListener();
  }

  private bindVisibilityListener() {
    if (this.visibilityListenerBound || typeof document === 'undefined') return;
    this.visibilityListenerBound = true;
    try {
      document.addEventListener('visibilitychange', () => {
        try {
          if (!this.ctx || this.ctx.state === 'closed') return;
          if (document.visibilityState === 'hidden') {
            if (this.ctx.state === 'running') {
              this.ctx.suspend().catch(() => {});
            }
          } else if (document.visibilityState === 'visible') {
            if (this.hasUserUnlocked && !this.isMuted && this.ctx.state === 'suspended') {
              this.ctx.resume().catch(() => {});
            }
          }
        } catch {}
      });
    } catch {}
  }

  private getOutputNode(): AudioNode | null {
    if (!this.ctx || this.ctx.state === 'closed') return null;
    if (!this.masterGain) {
      try {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return this.ctx.destination;
      }
    }
    return this.masterGain;
  }

  private shouldThrottleSfx(key: string, minIntervalMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastSfxTimestamps[key] || 0;
    if (now - last < minIntervalMs) return true;
    this.lastSfxTimestamps[key] = now;
    return false;
  }

  private scheduleSafeTimeout(fn: () => void, delayMs: number): number | null {
    if (typeof window === 'undefined') return null;
    const id = window.setTimeout(() => {
      this.pendingTimers.delete(id);
      if (!this.ctx || this.ctx.state === 'closed') return;
      try {
        fn();
      } catch {}
    }, delayMs);
    this.pendingTimers.add(id);
    return id;
  }

  private clearPendingTimers() {
    for (const id of this.pendingTimers) {
      clearTimeout(id);
    }
    this.pendingTimers.clear();
  }

  private autoDisconnect(source: AudioScheduledSourceNode, ...nodes: AudioNode[]) {
    try {
      source.onended = () => {
        try {
          source.disconnect();
          for (const n of nodes) {
            n.disconnect();
          }
        } catch {}
      };
    } catch {}
  }

  private hasActiveCtx(): boolean {
    return Boolean(this.ctx && this.ctx.state !== 'closed');
  }

  private getNoiseBuffer(key: string, durationSec: number, shapeFn: (i: number, sr: number, len: number) => number): AudioBuffer | null {
    if (!this.hasActiveCtx() || !this.ctx) return null;
    try {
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
    } catch {
      return null;
    }
  }

  private initCtx() {
    try {
      this.bindVisibilityListener();
      if (this.ctx && this.ctx.state === 'closed') {
        this.ctx = null;
        this.masterGain = null;
        this.teardownEngineNodesImmediate();
        this.noiseBufferCache.clear();
      }
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (typeof AudioCtxClass !== 'function') return;
        this.ctx = new AudioCtxClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended' && (typeof document === 'undefined' || document.visibilityState !== 'hidden')) {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      this.ctx = null;
      this.masterGain = null;
    }
  }

  /**
   * Lazily initializes and unlocks the single shared AudioContext on first user gesture
   * (ON button tap, REV/GAS tap, HORN tap, or screen touch) for iOS/Android mobile compatibility.
   */
  public unlockAudio() {
    this.hasUserUnlocked = true;
    try {
      this.initCtx();
      if (this.ctx && this.ctx.state === 'suspended' && (typeof document === 'undefined' || document.visibilityState !== 'hidden')) {
        this.ctx.resume().catch(() => {});
      }
    } catch {}
  }

  public subscribeMute(listener: (muted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    try {
      if (this.masterGain && this.hasActiveCtx() && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.03);
      }
    } catch {}
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.clearPendingTimers();
    }
    try {
      if (this.masterGain && this.hasActiveCtx() && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.025);
      }
      if (muted && this.engineGain && this.hasActiveCtx() && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.025);
      }
      if (muted) {
        this.stopHomeGeneratorHum();
      }
    } catch {}
    for (const cb of this.muteListeners) {
      try {
        cb(muted);
      } catch {}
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
   * Vehicle-specific procedural horn:
   * - Keke Napep: snappy high "PEEP-PEEP!" chirp
   * - Danfo / Buses: deep resonant dual air-horn ("POMM-POMM!")
   */
  public playHorn(isMusical: boolean = false, vehicleId?: string) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
          gain.connect(out);
          this.autoDisconnect(osc, filter, gain);

          osc.start(noteTime);
          osc.stop(noteTime + 0.20);
        });
        return;
      }

      if (vehicleId === 'KEKE_NAPEP') {
        const playKekePeep = (startTime: number, dur: number) => {
          if (!this.ctx) return;
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc1.type = 'square';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(665, startTime);
          osc2.frequency.setValueAtTime(845, startTime);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1550, startTime);
          filter.Q.setValueAtTime(1.6, startTime);

          gain.gain.setValueAtTime(0.005, startTime);
          gain.gain.linearRampToValueAtTime(0.26, startTime + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          this.autoDisconnect(osc1, filter, gain);
          this.autoDisconnect(osc2);

          osc1.start(startTime);
          osc2.start(startTime);
          osc1.stop(startTime + dur + 0.02);
          osc2.stop(startTime + dur + 0.02);
        };

        playKekePeep(t, 0.095);
        this.scheduleSafeTimeout(() => {
          if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
          playKekePeep(this.ctx.currentTime, 0.125);
        }, 135);
        return;
      }

      // Authentic resonant Danfo dual air-horn: A3 (220 Hz) & C#4 (277.18 Hz) + A2 sub (110 Hz)
      const playAirHornBurst = (startTime: number, duration: number) => {
        if (!this.ctx) return;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const osc3 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc3.type = 'triangle';

        osc1.frequency.setValueAtTime(220, startTime);
        osc2.frequency.setValueAtTime(277.18, startTime);
        osc3.frequency.setValueAtTime(110, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, startTime);
        filter.Q.setValueAtTime(2.5, startTime);

        gain.gain.setValueAtTime(0.01, startTime);
        gain.gain.linearRampToValueAtTime(0.35, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc1.connect(filter);
        osc2.connect(filter);
        osc3.connect(filter);
        filter.connect(gain);
        gain.connect(out);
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

      playAirHornBurst(t, 0.22);
      this.scheduleSafeTimeout(() => {
        if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
        playAirHornBurst(this.ctx.currentTime, 0.26);
      }, 160);
    } catch {}
  }

  /**
   * Police & LASTMA Emergency Patrol / Tow Siren (Authentic dual-pitch wail)
   */
  public playSiren(isYelp: boolean = false) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.9);
    } catch {}
  }

  public startChaseSiren() {
    if (this.chaseSirenTimer !== null || typeof window === 'undefined') return;
    if (!this.isMuted) {
      this.playSiren(true);
    }
    this.chaseSirenTimer = window.setInterval(() => {
      if (!this.isMuted) {
        this.playSiren(true);
      }
    }, 980);
  }

  public stopChaseSiren() {
    if (this.chaseSirenTimer !== null) {
      clearInterval(this.chaseSirenTimer);
      this.chaseSirenTimer = null;
    }
  }

  public playBootDoorSound(isOpen: boolean) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = isOpen ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isOpen ? 180 : 90, t);
      osc.frequency.exponentialRampToValueAtTime(isOpen ? 340 : 45, t + 0.15);

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.25);
    } catch {}
  }

  public playWiperSweep() {
    if (this.isMuted || this.shouldThrottleSfx('wiper', 280)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
      gain.connect(out);
      this.autoDisconnect(osc, filter, gain);

      osc.start(t);
      osc.stop(t + 0.25);
    } catch {}
  }

  public playPotholeThud() {
    if (this.isMuted || this.shouldThrottleSfx('thud', 140)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(75, t);
      osc.frequency.exponentialRampToValueAtTime(20, t + 0.25);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.3);
    } catch {}
  }

  public playSplash() {
    if (this.isMuted || this.shouldThrottleSfx('splash', 140)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
      gain.connect(out);
      this.autoDisconnect(noise, filter, gain);

      noise.start(t);
      noise.stop(t + 0.22);
    } catch {}
  }

  public playUpgradeChime() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        osc.start(noteTime);
        osc.stop(noteTime + 0.28);
      });
    } catch {}
  }

  public playDoorSlap() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
      gain.connect(out);
      this.autoDisconnect(osc, gain);
      this.autoDisconnect(noise);

      osc.start(t);
      noise.start(t);
      osc.stop(t + 0.12);
      noise.stop(t + 0.12);

      this.scheduleSafeTimeout(() => {
        if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
        const out2 = this.getOutputNode();
        if (!out2) return;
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
        gain2.connect(out2);
        this.autoDisconnect(osc2, gain2);
        this.autoDisconnect(noise2);

        osc2.start(t2);
        noise2.start(t2);
        osc2.stop(t2 + 0.1);
        noise2.stop(t2 + 0.1);
      }, 110);
    } catch {}
  }

  public playDoorSlide(isOpen: boolean) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.hasActiveCtx() || !this.ctx || !out) return;

      const t = this.ctx.currentTime;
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
      gain.connect(out);
      this.autoDisconnect(noise, filter, gain);
      noise.start(t);
      noise.stop(t + 0.28);

      this.scheduleSafeTimeout(() => {
        if (!this.hasActiveCtx() || !this.ctx || this.isMuted) return;
        const out2 = this.getOutputNode();
        if (!out2) return;
        const tLatch = this.ctx.currentTime;
        const clunkOsc = this.ctx.createOscillator();
        const clunkGain = this.ctx.createGain();
        clunkOsc.type = 'triangle';
        clunkOsc.frequency.setValueAtTime(isOpen ? 110 : 85, tLatch);
        clunkOsc.frequency.exponentialRampToValueAtTime(30, tLatch + 0.08);

        clunkGain.gain.setValueAtTime(0.4, tLatch);
        clunkGain.gain.exponentialRampToValueAtTime(0.001, tLatch + 0.09);

        clunkOsc.connect(clunkGain);
        clunkGain.connect(out2);
        this.autoDisconnect(clunkOsc, clunkGain);
        clunkOsc.start(tLatch);
        clunkOsc.stop(tLatch + 0.1);
      }, 180);
    } catch {}
  }

  public playAirBrakeHiss() {
    if (this.isMuted || this.shouldThrottleSfx('airBrake', 260)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.hasActiveCtx() || !this.ctx || !out) return;

      const t = this.ctx.currentTime;
      // Soft damped brake-pad / hydraulic hush (zero high-frequency snare snap)
      const buffer = this.getNoiseBuffer(
        'hydraulicBrake',
        0.28,
        (i, sr) => (Math.random() * 2 - 1) * Math.sin(Math.min(1, i / (sr * 0.28)) * Math.PI)
      );
      if (buffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const band = this.ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(340, t);
        band.frequency.exponentialRampToValueAtTime(145, t + 0.24);
        band.Q.setValueAtTime(0.95, t);

        const ceiling = this.ctx.createBiquadFilter();
        ceiling.type = 'lowpass';
        ceiling.frequency.setValueAtTime(480, t);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.001, t);
        nGain.gain.linearRampToValueAtTime(0.075, t + 0.035);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

        noise.connect(band);
        band.connect(ceiling);
        ceiling.connect(nGain);
        nGain.connect(out);
        this.autoDisconnect(noise, band, ceiling, nGain);

        noise.start(t);
        noise.stop(t + 0.27);
      }

      // Subtle low hydraulic caliper settle
      const thud = this.ctx.createOscillator();
      const thudFilter = this.ctx.createBiquadFilter();
      const thudGain = this.ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(92, t);
      thud.frequency.exponentialRampToValueAtTime(52, t + 0.11);

      thudFilter.type = 'lowpass';
      thudFilter.frequency.setValueAtTime(180, t);

      thudGain.gain.setValueAtTime(0.001, t);
      thudGain.gain.linearRampToValueAtTime(0.065, t + 0.015);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      thud.connect(thudFilter);
      thudFilter.connect(thudGain);
      thudGain.connect(out);
      this.autoDisconnect(thud, thudFilter, thudGain);

      thud.start(t);
      thud.stop(t + 0.13);
    } catch {}
  }

  public playPassengerBoarding() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      if (!this.hasActiveCtx() || !this.ctx) return;

      this.playFootstep();
      this.scheduleSafeTimeout(() => {
        if (!this.isMuted) this.playCoin();
      }, 120);
    } catch {}
  }

  public playReverseBeep() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1046.5, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.02);
      gain.gain.setValueAtTime(0.07, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.15);
    } catch {}
  }

  public playReverseGearEngaged() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
      gain.connect(out);
      this.autoDisconnect(osc, filter, gain);

      osc.start(t);
      osc.stop(t + 0.14);
    } catch {}
  }

  public playGearShift() {
    this.playReverseGearEngaged();
  }

  public playCoin() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, t);
      osc.frequency.setValueAtTime(1318.51, t + 0.06);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.25);
    } catch {}
  }

  public playBrake() {
    if (this.isMuted || this.shouldThrottleSfx('brake', 220)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(98, t);
      osc.frequency.exponentialRampToValueAtTime(54, t + 0.12);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, filter, gain);

      osc.start(t);
      osc.stop(t + 0.15);
    } catch {}
  }

  public playCrash() {
    if (this.isMuted || this.shouldThrottleSfx('crash', 140)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(90, t);
      osc.frequency.exponentialRampToValueAtTime(25, t + 0.25);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);

      osc.start(t);
      osc.stop(t + 0.3);
    } catch {}
  }

  private isEngineRunningState: boolean = false;

  private teardownEngineNodesImmediate() {
    if (this.engineStopCleanupTimer !== null) {
      clearTimeout(this.engineStopCleanupTimer);
      this.engineStopCleanupTimer = null;
    }
    const stopAndDisconnect = (node: AudioNode | null, isOsc = false) => {
      if (!node) return;
      try {
        if (isOsc) (node as OscillatorNode).stop();
      } catch {}
      try {
        node.disconnect();
      } catch {}
    };
    stopAndDisconnect(this.engineOsc, true);
    stopAndDisconnect(this.engineSubOsc, true);
    stopAndDisconnect(this.engineLfoOsc, true);
    stopAndDisconnect(this.engineLfoGain);
    stopAndDisconnect(this.engineSubGain);
    stopAndDisconnect(this.engineFilter);
    stopAndDisconnect(this.engineGain);

    this.engineOsc = null;
    this.engineSubOsc = null;
    this.engineSubGain = null;
    this.engineLfoOsc = null;
    this.engineLfoGain = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.lastEngineSpeed = -1;
    this.lastEngineGear = '';
    this.lastEngineRevving = false;
  }

  /**
   * Initializes persistent vehicle engine oscillators ONCE when engine turns ON (never inside rAF).
   */
  private initEngineNodes(vehicleId: string = this.activeVehicleId) {
    if (!this.hasActiveCtx() || !this.ctx) return;
    if (this.engineStopCleanupTimer !== null) {
      clearTimeout(this.engineStopCleanupTimer);
      this.engineStopCleanupTimer = null;
    }
    if (this.engineOsc && this.engineFilter && this.engineGain && this.activeVehicleId === vehicleId) {
      return;
    }
    if (this.engineOsc) {
      this.teardownEngineNodesImmediate();
    }
    const out = this.getOutputNode();
    if (!out) return;

    try {
      this.activeVehicleId = vehicleId;
      const isKeke = isThreeWheelerId(vehicleId);
      const isElectric = isElectricVehicleId(vehicleId);
      const isLuxury =
        !isElectric &&
        (vehicleId === 'BENZ_E' ||
          vehicleId === 'TOKUNBO_CRV' ||
          vehicleId === 'TOYOTA_FORTUNER' ||
          vehicleId === 'KIA_CARNIVAL' ||
          vehicleId === 'HONDA_CIVIC');
      const t = this.ctx.currentTime;

      this.engineOsc = this.ctx.createOscillator();
      this.engineSubOsc = this.ctx.createOscillator();
      this.engineLfoOsc = this.ctx.createOscillator();
      this.engineLfoGain = this.ctx.createGain();
      this.engineSubGain = this.ctx.createGain();
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineGain = this.ctx.createGain();

      // Keke Napep: single-cylinder putt-putt
      // Luxury Cars: smooth refined V6/inline-6 twin harmonic purr (no diesel rattle)
      // EV: subtle futuristic inverter hum
      // Danfo Bus: deeper diesel rumble
      this.engineOsc.type = isElectric ? 'sine' : isLuxury ? 'triangle' : 'sawtooth';
      this.engineSubOsc.type = 'sine';
      this.engineLfoOsc.type = 'sine';

      this.engineOsc.frequency.setValueAtTime(isKeke ? 50 : isElectric ? 140 : isLuxury ? 76 : 62, t);
      this.engineSubOsc.frequency.setValueAtTime(isKeke ? 25 : isElectric ? 70 : isLuxury ? 38 : 31, t);
      this.engineLfoOsc.frequency.setValueAtTime(isKeke ? 16 : isElectric ? 6 : isLuxury ? 4 : 11, t);
      this.engineLfoGain.gain.setValueAtTime(isKeke ? 75 : isElectric ? 8 : isLuxury ? 12 : 42, t);

      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.setValueAtTime(isKeke ? 210 : isElectric ? 320 : isLuxury ? 240 : 165, t);
      this.engineFilter.Q.setValueAtTime(isKeke ? 1.4 : isLuxury ? 0.7 : 0.9, t);

      this.engineSubGain.gain.setValueAtTime(isKeke ? 0.45 : isElectric ? 0.35 : isLuxury ? 0.72 : 0.85, t);
      this.engineGain.gain.setValueAtTime(0.001, t);
      this.engineGain.gain.setTargetAtTime(
        this.isMuted ? 0 : isKeke ? 0.055 : isElectric ? 0.028 : isLuxury ? 0.052 : 0.068,
        t,
        0.06
      );

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineSubGain);
      this.engineSubGain.connect(this.engineFilter);
      this.engineLfoOsc.connect(this.engineLfoGain);
      this.engineLfoGain.connect(this.engineFilter.frequency);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(out);

      this.engineOsc.start(t);
      this.engineSubOsc.start(t);
      this.engineLfoOsc.start(t);
    } catch {
      this.teardownEngineNodesImmediate();
    }
  }

  /**
   * Zero-lag procedural engine modulation inside game loop.
   * Never creates/destroys audio nodes in rAF; only smoothly updates pitch/filter/volume via setTargetAtTime()
   * when speed/RPM, gear, vehicle profile, or throttle state actually changes.
   */
  public updateEngine(
    speedKmH: number,
    gear: string = 'D',
    vehicleId: string = this.activeVehicleId,
    isRevving: boolean = false
  ) {
    try {
      if (this.isMuted || !this.isEngineRunningState) {
        if (this.engineGain && this.hasActiveCtx() && this.ctx && this.ctx.state === 'running') {
          this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
        }
        return;
      }

      if (!this.hasActiveCtx() || !this.ctx || this.ctx.state !== 'running') {
        return;
      }

      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const quantizedSpeed = Math.round(speedKmH * 2) / 2;
      if (
        this.engineOsc &&
        vehicleId === this.lastEngineVehicleId &&
        gear === this.lastEngineGear &&
        isRevving === this.lastEngineRevving &&
        Math.abs(quantizedSpeed - this.lastEngineSpeed) < 0.8 &&
        nowMs - this.lastEngineUpdateMs < 75
      ) {
        return;
      }

      if (!this.engineOsc || !this.engineFilter || !this.engineGain || this.activeVehicleId !== vehicleId) {
        this.initEngineNodes(vehicleId);
      }

      if (!this.engineOsc || !this.engineSubOsc || !this.engineLfoOsc || !this.engineLfoGain || !this.engineFilter || !this.engineGain) {
        return;
      }

      this.lastEngineUpdateMs = nowMs;
      this.lastEngineSpeed = quantizedSpeed;
      this.lastEngineGear = gear;
      this.lastEngineRevving = isRevving;
      this.lastEngineVehicleId = vehicleId;

      const t = this.ctx.currentTime;
      const normSpeed = Math.max(0, Math.min(220, speedKmH));
      const isKeke = isThreeWheelerId(vehicleId);
      const isElectric = isElectricVehicleId(vehicleId);
      const isLuxury =
        !isElectric &&
        (vehicleId === 'BENZ_E' ||
          vehicleId === 'TOKUNBO_CRV' ||
          vehicleId === 'TOYOTA_FORTUNER' ||
          vehicleId === 'KIA_CARNIVAL' ||
          vehicleId === 'HONDA_CIVIC');
      const revLift = isRevving ? 1 : 0;

      if (isElectric) {
        const evRatio = Math.max(0, Math.min(1, normSpeed / 85));
        const targetOsc = 135 + evRatio * 240 + revLift * 45;
        this.engineOsc.frequency.setTargetAtTime(targetOsc, t, 0.05);
        this.engineSubOsc.frequency.setTargetAtTime(targetOsc * 0.5, t, 0.05);
        this.engineLfoOsc.frequency.setTargetAtTime(6 + evRatio * 8, t, 0.05);
        this.engineLfoGain.gain.setTargetAtTime(6, t, 0.05);
        this.engineFilter.frequency.setTargetAtTime(300 + evRatio * 340, t, 0.05);
        this.engineGain.gain.setTargetAtTime(0.02 + evRatio * 0.026 + revLift * 0.01, t, 0.05);
      } else if (isLuxury) {
        // Silky multi-speed luxury V6 / Twin-Turbo purr (Benz E-Class / CR-V / Fortuner / Civic)
        const isSportBenz = vehicleId === 'BENZ_E' || vehicleId === 'HONDA_CIVIC';
        const rpmRatio =
          gear === 'N' || gear === 'P'
            ? revLift * 0.45
            : gear === 'R'
            ? Math.min(1, normSpeed / 30) * 0.4 + revLift * 0.15
            : Math.min(1, ((normSpeed % 48) / 48) * 0.65 + (normSpeed / 210) * 0.45 + revLift * 0.18);
        const subFreq = (isSportBenz ? 36 : 34) + rpmRatio * 26 + revLift * 6;
        const midFreq = subFreq * 2.0;
        const cutoff = 210 + rpmRatio * 240 + revLift * 75;
        const targetVol = 0.044 + rpmRatio * 0.028 + revLift * 0.016;

        this.engineOsc.frequency.setTargetAtTime(midFreq, t, 0.05);
        this.engineSubOsc.frequency.setTargetAtTime(subFreq, t, 0.05);
        this.engineLfoOsc.frequency.setTargetAtTime(4 + rpmRatio * 6, t, 0.05);
        this.engineLfoGain.gain.setTargetAtTime(10 + rpmRatio * 14, t, 0.05);
        this.engineFilter.frequency.setTargetAtTime(cutoff, t, 0.05);
        this.engineGain.gain.setTargetAtTime(targetVol, t, 0.05);
      } else if (isKeke) {
        // Keke Napep: lightweight high-pitched single-cylinder putt-putt (48-55 Hz idle -> smooth climb on REV & km/h)
        if (gear === 'R') {
          const revRatio = Math.max(0, Math.min(1, normSpeed / 25));
          const targetOsc = 50 + revRatio * 34 + revLift * 18;
          const targetCutoff = 200 + revRatio * 180 + revLift * 120;
          const targetGain = 0.052 + revRatio * 0.032 + revLift * 0.025;
          this.engineOsc.frequency.setTargetAtTime(targetOsc, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(targetOsc * 0.5, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(16 + revRatio * 14 + revLift * 6, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(85 + revRatio * 60, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(targetCutoff, t, 0.05);
          this.engineGain.gain.setTargetAtTime(targetGain, t, 0.05);
        } else if (gear === 'N' || gear === 'P') {
          const targetOsc = 49 + revLift * 24;
          this.engineOsc.frequency.setTargetAtTime(targetOsc, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(targetOsc * 0.5, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(15 + revLift * 10, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(75 + revLift * 45, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(205 + revLift * 140, t, 0.05);
          this.engineGain.gain.setTargetAtTime(0.048 + revLift * 0.03, t, 0.05);
        } else {
          const speedRatio = Math.max(0, Math.min(1, normSpeed / 78));
          const targetOsc = 50 + speedRatio * 68 + revLift * 18;
          const targetCutoff = 210 + speedRatio * 290 + revLift * 115;
          const targetGain = 0.05 + speedRatio * 0.042 + revLift * 0.028;
          this.engineOsc.frequency.setTargetAtTime(targetOsc, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(targetOsc * 0.5, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(16 + speedRatio * 22 + revLift * 6, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(80 + speedRatio * 85, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(targetCutoff, t, 0.05);
          this.engineGain.gain.setTargetAtTime(targetGain, t, 0.05);
        }
      } else {
        // Danfo Bus / Heavy Vehicle: deeper diesel rumble (28-35 Hz sub-bass + midrange rattle) with 1st->2nd->3rd gear shift drops
        if (gear === 'R') {
          const revRatio = Math.max(0, Math.min(1, normSpeed / 24));
          const subFreq = 31 + revRatio * 14 + revLift * 5;
          const midFreq = 64 + revRatio * 26 + revLift * 10;
          this.engineOsc.frequency.setTargetAtTime(midFreq, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(subFreq, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(12 + revRatio * 8 + revLift * 3, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(48 + revRatio * 35, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(175 + revRatio * 95 + revLift * 45, t, 0.05);
          this.engineGain.gain.setTargetAtTime(0.068 + revRatio * 0.032 + revLift * 0.02, t, 0.05);
        } else if (gear === 'N' || gear === 'P') {
          const subIdle = 30 + revLift * 9;
          const midIdle = 60 + revLift * 20;
          this.engineOsc.frequency.setTargetAtTime(midIdle, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(subIdle, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(11 + revLift * 5, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(40 + revLift * 28, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(155 + revLift * 85, t, 0.05);
          this.engineGain.gain.setTargetAtTime(0.062 + revLift * 0.028, t, 0.05);
        } else {
          // Simulated 3-speed gearbox (1st -> 2nd -> 3rd) with distinct pitch drop on each shift
          let gearNum = 1;
          let rpmInGear = 0;
          if (normSpeed < 24) {
            gearNum = 1;
            rpmInGear = normSpeed / 24;
          } else if (normSpeed < 54) {
            gearNum = 2;
            rpmInGear = 0.24 + ((normSpeed - 24) / 30) * 0.76;
          } else {
            gearNum = 3;
            rpmInGear = 0.28 + Math.min(1, (normSpeed - 54) / 62) * 0.72;
          }
          const gearPitchBase = gearNum === 1 ? 0 : gearNum === 2 ? 6 : 12;
          const subFreq = 30 + gearPitchBase * 0.45 + rpmInGear * 18 + revLift * 4.5;
          const midFreq = 60 + gearPitchBase + rpmInGear * 46 + revLift * 11;
          const cutoff = 160 + gearNum * 20 + rpmInGear * 135 + revLift * 50;
          const targetVol = 0.062 + rpmInGear * 0.036 + revLift * 0.022;

          this.engineOsc.frequency.setTargetAtTime(midFreq, t, 0.05);
          this.engineSubOsc.frequency.setTargetAtTime(subFreq, t, 0.05);
          this.engineLfoOsc.frequency.setTargetAtTime(11 + rpmInGear * 11 + revLift * 3, t, 0.05);
          this.engineLfoGain.gain.setTargetAtTime(45 + rpmInGear * 45, t, 0.05);
          this.engineFilter.frequency.setTargetAtTime(cutoff, t, 0.05);
          this.engineGain.gain.setTargetAtTime(targetVol, t, 0.05);
        }
      }
    } catch {}
  }

  public stopEngine() {
    this.isEngineRunningState = false;
    this.clearPendingTimers();
    this.stopChaseSiren();
    try {
      if (this.engineStopCleanupTimer !== null) {
        clearTimeout(this.engineStopCleanupTimer);
        this.engineStopCleanupTimer = null;
      }
      if (this.engineGain && this.hasActiveCtx() && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.025);
        this.engineStopCleanupTimer = window.setTimeout(() => {
          this.engineStopCleanupTimer = null;
          if (!this.isEngineRunningState) {
            this.teardownEngineNodesImmediate();
          }
        }, 120);
      } else {
        this.teardownEngineNodesImmediate();
      }
    } catch {
      this.teardownEngineNodesImmediate();
    }
  }

  /**
   * Dead starter / ignition relay mechanical click when engine is off
   */
  public playStarterDeadClick() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.045);
    } catch {}
  }

  /**
   * Conductor / Agbero gate whistle when rolling out of the motor park gate
   */
  public playParkExitWhistle() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;
      const t = this.ctx.currentTime;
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
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        osc.start(t);
        osc.stop(t + 0.42);
      });
    } catch {}
  }

  /**
   * Procedural Starter Crank (0.6s-1.2s whir + compression chug) and Engine Catch / Shutdown.
   * - Low condition (< 30%): extended crank (~1.08s) before catching
   * - Fuel === 0%: crank whir + compression chugs WITHOUT catching
   */
  public playEngineIgnition(turnOn: boolean = true, options?: EngineIgnitionOptions) {
    if (this.isMuted && turnOn) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const vehicleId = options?.vehicleId || this.activeVehicleId;
      const fuelPercent = options?.fuelPercent ?? 100;
      const healthPercent = options?.healthPercent ?? 100;
      const isKeke = vehicleId === 'KEKE_NAPEP';
      const t = this.ctx.currentTime;

      if (turnOn) {
        this.activeVehicleId = vehicleId;
        this.clearPendingTimers();

        const isOutOfFuel = fuelPercent <= 0;
        const isWeakCondition = healthPercent < 30;
        const crankDuration = isOutOfFuel ? 0.96 : isWeakCondition ? 1.08 : 0.68;

        // 0. Key-turn starter relay click
        const clickOsc = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(720, t);
        clickOsc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
        clickGain.gain.setValueAtTime(0.18, t);
        clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
        clickOsc.connect(clickGain);
        clickGain.connect(out);
        this.autoDisconnect(clickOsc, clickGain);
        clickOsc.start(t);
        clickOsc.stop(t + 0.05);

        // 1. Modulated Starter Motor Whir (sawtooth/triangle + LFO + bandpass filter)
        const starterOsc = this.ctx.createOscillator();
        const starterMod = this.ctx.createOscillator();
        const starterModGain = this.ctx.createGain();
        const starterFilter = this.ctx.createBiquadFilter();
        const starterGain = this.ctx.createGain();

        starterOsc.type = isKeke ? 'triangle' : 'sawtooth';
        const baseWhir = isKeke ? 215 : 155;
        const whirPeak = isOutOfFuel ? baseWhir + 12 : baseWhir + (isWeakCondition ? 35 : 70);
        starterOsc.frequency.setValueAtTime(baseWhir, t + 0.03);
        starterOsc.frequency.linearRampToValueAtTime(whirPeak, t + crankDuration);

        starterMod.type = 'sine';
        starterMod.frequency.setValueAtTime(isWeakCondition || isOutOfFuel ? 7.5 : 10.5, t + 0.03);
        starterModGain.gain.setValueAtTime(34, t + 0.03);

        starterFilter.type = 'bandpass';
        starterFilter.frequency.setValueAtTime(isKeke ? 560 : 420, t + 0.03);
        starterFilter.Q.setValueAtTime(1.8, t + 0.03);

        starterGain.gain.setValueAtTime(0.005, t + 0.03);
        starterGain.gain.linearRampToValueAtTime(0.095, t + 0.09);
        starterGain.gain.exponentialRampToValueAtTime(0.002, t + crankDuration + 0.04);

        starterMod.connect(starterModGain);
        starterModGain.connect(starterOsc.frequency);
        starterOsc.connect(starterFilter);
        starterFilter.connect(starterGain);
        starterGain.connect(out);
        this.autoDisconnect(starterOsc, starterFilter, starterGain);
        this.autoDisconnect(starterMod, starterModGain);

        starterOsc.start(t + 0.03);
        starterMod.start(t + 0.03);
        starterOsc.stop(t + crankDuration + 0.06);
        starterMod.stop(t + crankDuration + 0.06);

        // 2. Rhythmic compression chugs across crank duration
        const chugStep = isWeakCondition || isOutOfFuel ? 0.145 : 0.115;
        const chugCount = Math.max(4, Math.floor((crankDuration - 0.06) / chugStep));
        for (let i = 0; i < chugCount; i++) {
          const ct = t + 0.045 + i * chugStep;
          const osc = this.ctx.createOscillator();
          const sub = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = isKeke ? 'sawtooth' : 'triangle';
          sub.type = 'sine';
          osc.frequency.setValueAtTime(isKeke ? 135 - i * 3 : 105 - i * 3, ct);
          osc.frequency.exponentialRampToValueAtTime(isKeke ? 52 : 34, ct + 0.085);
          sub.frequency.setValueAtTime(isKeke ? 65 : 54, ct);
          sub.frequency.exponentialRampToValueAtTime(isKeke ? 34 : 26, ct + 0.085);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(isKeke ? 380 : 280, ct);
          filter.Q.setValueAtTime(1.2, ct);

          gain.gain.setValueAtTime(isOutOfFuel && i >= chugCount - 2 ? 0.07 : 0.14, ct);
          gain.gain.exponentialRampToValueAtTime(0.004, ct + 0.095);

          osc.connect(filter);
          sub.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          this.autoDisconnect(osc, filter, gain);
          this.autoDisconnect(sub);

          osc.start(ct);
          sub.start(ct);
          osc.stop(ct + 0.105);
          sub.stop(ct + 0.105);
        }

        if (isOutOfFuel) {
          // Fuel === 0%: crank does NOT catch; ensure persistent engine remains OFF
          this.isEngineRunningState = false;
          this.stopEngine();
          return;
        }

        // 3. Catch transition into persistent running engine
        this.isEngineRunningState = true;
        this.scheduleSafeTimeout(() => {
          if (!this.isMuted && this.isEngineRunningState && this.hasActiveCtx() && this.ctx) {
            this.initEngineNodes(vehicleId);
            // Brief startup flare that settles smoothly into idle via persistent nodes
            if (this.engineOsc && this.engineFilter && this.engineGain) {
              const catchNow = this.ctx.currentTime;
              this.engineOsc.frequency.setTargetAtTime(isKeke ? 82 : 92, catchNow, 0.04);
              this.engineFilter.frequency.setTargetAtTime(isKeke ? 420 : 310, catchNow, 0.04);
              this.engineGain.gain.setTargetAtTime(isKeke ? 0.11 : 0.125, catchNow, 0.04);
              this.scheduleSafeTimeout(() => {
                if (!this.isMuted && this.isEngineRunningState) {
                  this.lastEngineSpeed = -1;
                  this.updateEngine(0, 'D', vehicleId, false);
                }
              }, 240);
            }
          }
        }, Math.round(crankDuration * 1000));
      } else {
        const wasRunning = this.isEngineRunningState;
        this.stopEngine();
        if (wasRunning) {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(isKeke ? 56 : 48, t);
          osc.frequency.exponentialRampToValueAtTime(18, t + 0.28);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(220, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          this.autoDisconnect(osc, filter, gain);
          osc.start(t);
          osc.stop(t + 0.32);
        }
      }
    } catch {}
  }

  /**
   * Walking footstep on asphalt
   */
  public playFootstep() {
    if (this.isMuted || this.shouldThrottleSfx('footstep', 120)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(85, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.06);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch {}
  }

  public playDoorOpenClose() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, gain);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch {}
  }

  public playBankDoorMantrap() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;

      const buzzOsc = this.ctx.createOscillator();
      const buzzGain = this.ctx.createGain();
      buzzOsc.type = 'sawtooth';
      buzzOsc.frequency.setValueAtTime(120, t);
      buzzGain.gain.setValueAtTime(0.14, t);
      buzzGain.gain.exponentialRampToValueAtTime(0.005, t + 0.32);
      buzzOsc.connect(buzzGain);
      buzzGain.connect(out);
      this.autoDisconnect(buzzOsc, buzzGain);
      buzzOsc.start(t);
      buzzOsc.stop(t + 0.34);

      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(920, t + 0.34);
      clickOsc.frequency.exponentialRampToValueAtTime(180, t + 0.42);
      clickGain.gain.setValueAtTime(0.25, t + 0.34);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      clickOsc.connect(clickGain);
      clickGain.connect(out);
      this.autoDisconnect(clickOsc, clickGain);
      clickOsc.start(t + 0.34);
      clickOsc.stop(t + 0.45);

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
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } catch {}
  }

  public playBankQueueChime(ticketCode?: string, counterNumber?: number, speakVoice: boolean = true) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const chimeNotes = [
        { freq: 783.99, offset: 0.0, duration: 0.55 },
        { freq: 659.25, offset: 0.28, duration: 0.55 },
        { freq: 523.25, offset: 0.56, duration: 0.85 },
      ];

      chimeNotes.forEach((note) => {
        if (!this.ctx) return;
        const start = t + note.offset;

        const osc = this.ctx.createOscillator();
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
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        this.autoDisconnect(harmonic, harmGain);

        osc.start(start);
        harmonic.start(start);
        osc.stop(start + note.duration + 0.02);
        harmonic.stop(start + note.duration + 0.02);
      });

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
          } catch {}
        }, 920);
      }
    } catch {}
  }

  public playBankCashCounter() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const notesToCount = 24;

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
        gain.connect(out);
        this.autoDisconnect(noise, filter, gain);

        noise.start(noteTime);
        noise.stop(noteTime + 0.018);
      }

      const motorOsc = this.ctx.createOscillator();
      const motorGain = this.ctx.createGain();
      motorOsc.type = 'sawtooth';
      motorOsc.frequency.setValueAtTime(145, t);
      motorOsc.frequency.linearRampToValueAtTime(185, t + 0.68);
      motorGain.gain.setValueAtTime(0.06, t);
      motorGain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      motorOsc.connect(motorGain);
      motorGain.connect(out);
      this.autoDisconnect(motorOsc, motorGain);
      motorOsc.start(t);
      motorOsc.stop(t + 0.73);

      const beepTime = t + 0.74;
      const beepOsc = this.ctx.createOscillator();
      const beepGain = this.ctx.createGain();
      beepOsc.type = 'sine';
      beepOsc.frequency.setValueAtTime(2450, beepTime);
      beepGain.gain.setValueAtTime(0.2, beepTime);
      beepGain.gain.exponentialRampToValueAtTime(0.001, beepTime + 0.14);
      beepOsc.connect(beepGain);
      beepGain.connect(out);
      this.autoDisconnect(beepOsc, beepGain);
      beepOsc.start(beepTime);
      beepOsc.stop(beepTime + 0.15);
    } catch {}
  }

  public playBankTellerStamp() {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        osc.start(st);
        osc.stop(st + 0.12);
      });
    } catch {}
  }

  public playPosBeep(isApproved: boolean = true) {
    if (this.isMuted) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      if (isApproved) {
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
          gain.connect(out);
          this.autoDisconnect(osc, gain);
          osc.start(bt);
          osc.stop(bt + 0.08);
        });

        const feedTime = t + 0.24;
        const feedOsc = this.ctx.createOscillator();
        const feedGain = this.ctx.createGain();
        feedOsc.type = 'sawtooth';
        feedOsc.frequency.setValueAtTime(320, feedTime);
        feedOsc.frequency.linearRampToValueAtTime(380, feedTime + 0.22);
        feedGain.gain.setValueAtTime(0.08, feedTime);
        feedGain.gain.exponentialRampToValueAtTime(0.001, feedTime + 0.24);
        feedOsc.connect(feedGain);
        feedGain.connect(out);
        this.autoDisconnect(feedOsc, feedGain);
        feedOsc.start(feedTime);
        feedOsc.stop(feedTime + 0.25);
      } else {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.setValueAtTime(150, t + 0.15);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(out);
        this.autoDisconnect(osc, gain);
        osc.start(t);
        osc.stop(t + 0.36);
      }
    } catch {}
  }

  public playConductorShout() {
    if (this.isMuted || this.shouldThrottleSfx('shout', 220)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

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
        gain.connect(out);
        this.autoDisconnect(osc, formant, gain);

        osc.start(st);
        osc.stop(st + syl.dur + 0.02);
      });
    } catch {}
  }

  public playUpNepaCheer() {
    if (this.isMuted || this.shouldThrottleSfx('up_nepa', 2500)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      // 1) Warm mains transformer hum surge
      const hum = this.ctx.createOscillator();
      const humGain = this.ctx.createGain();
      hum.type = 'triangle';
      hum.frequency.setValueAtTime(60, t);
      hum.frequency.exponentialRampToValueAtTime(120, t + 0.28);
      humGain.gain.setValueAtTime(0.01, t);
      humGain.gain.linearRampToValueAtTime(0.16, t + 0.08);
      humGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      hum.connect(humGain);
      humGain.connect(out);
      this.autoDisconnect(hum, humGain);
      hum.start(t);
      hum.stop(t + 0.48);

      // 2) Distant neighborhood kids cheering "UP NE-PA!" melodic shout
      const cheerVoices = [
        { offset: 0.14, f0: 520, f1: 760, dur: 0.18 },
        { offset: 0.34, f0: 660, f1: 880, dur: 0.16 },
        { offset: 0.52, f0: 780, f1: 990, dur: 0.34 },
      ];
      cheerVoices.forEach((v) => {
        if (!this.ctx) return;
        const st = t + v.offset;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(v.f0, st);
        osc.frequency.exponentialRampToValueAtTime(v.f1, st + v.dur);
        osc2.frequency.setValueAtTime(v.f0 * 1.24, st);
        osc2.frequency.exponentialRampToValueAtTime(v.f1 * 1.24, st + v.dur);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1450, st);
        filter.Q.setValueAtTime(2.0, st);

        gain.gain.setValueAtTime(0.005, st);
        gain.gain.linearRampToValueAtTime(0.11, st + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, st + v.dur);

        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        this.autoDisconnect(osc, filter, gain);
        this.autoDisconnect(osc2);

        osc.start(st);
        osc2.start(st);
        osc.stop(st + v.dur + 0.02);
        osc2.stop(st + v.dur + 0.02);
      });
    } catch {}
  }

  public playNepaBlackoutClick() {
    if (this.isMuted || this.shouldThrottleSfx('nepa_cut', 1800)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      // Sharp breaker clack
      const clack = this.ctx.createOscillator();
      const clackGain = this.ctx.createGain();
      clack.type = 'square';
      clack.frequency.setValueAtTime(280, t);
      clack.frequency.exponentialRampToValueAtTime(55, t + 0.08);
      clackGain.gain.setValueAtTime(0.22, t);
      clackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      clack.connect(clackGain);
      clackGain.connect(out);
      this.autoDisconnect(clack, clackGain);
      clack.start(t);
      clack.stop(t + 0.1);

      // Power-down pitch drop
      const drop = this.ctx.createOscillator();
      const dropGain = this.ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(220, t + 0.04);
      drop.frequency.exponentialRampToValueAtTime(42, t + 0.52);
      dropGain.gain.setValueAtTime(0.14, t + 0.04);
      dropGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      drop.connect(dropGain);
      dropGain.connect(out);
      this.autoDisconnect(drop, dropGain);
      drop.start(t + 0.04);
      drop.stop(t + 0.56);
    } catch {}
  }

  public playMosquitoBuzz() {
    if (this.isMuted || this.shouldThrottleSfx('mosquito', 4500)) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.linearRampToValueAtTime(790, t + 0.32);
      osc.frequency.linearRampToValueAtTime(610, t + 0.65);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1850, t);
      filter.Q.setValueAtTime(4.5, t);

      gain.gain.setValueAtTime(0.002, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.18);
      gain.gain.linearRampToValueAtTime(0.04, t + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      this.autoDisconnect(osc, filter, gain);
      osc.start(t);
      osc.stop(t + 0.74);
    } catch {}
  }

  public startHomeGeneratorHum(soundproof: boolean = false) {
    if (this.isMuted || this.homeGenOsc) return;
    try {
      this.unlockAudio();
      const out = this.getOutputNode();
      if (!this.ctx || !out) return;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(soundproof ? 46 : 56, t);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(soundproof ? 11 : 18, t);
      lfoGain.gain.setValueAtTime(soundproof ? 2 : 5.5, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(soundproof ? 180 : 340, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(soundproof ? 0.035 : 0.085, t + 0.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      osc.start(t);
      lfo.start(t);

      this.homeGenOsc = osc;
      this.homeGenLfo = lfo;
      this.homeGenLfoGain = lfoGain;
      this.homeGenGain = gain;
    } catch {}
  }

  public stopHomeGeneratorHum() {
    try {
      if (this.homeGenOsc) {
        try {
          this.homeGenOsc.stop();
          this.homeGenOsc.disconnect();
        } catch {}
        this.homeGenOsc = null;
      }
      if (this.homeGenLfo) {
        try {
          this.homeGenLfo.stop();
          this.homeGenLfo.disconnect();
        } catch {}
        this.homeGenLfo = null;
      }
      if (this.homeGenLfoGain) {
        try {
          this.homeGenLfoGain.disconnect();
        } catch {}
        this.homeGenLfoGain = null;
      }
      if (this.homeGenGain) {
        try {
          this.homeGenGain.disconnect();
        } catch {}
        this.homeGenGain = null;
      }
    } catch {}
  }
}

export const soundEngine = new DanfoSoundEngine();

