/**
 * Procedural Web Audio Afrobeat Radio Engine for LagosExpress
 * Plays synthesized Lagos radio stations: Wazobia FM, Eko Fuji Wave, and Highlife Groove.
 */

class AfrobeatRadioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private currentStation: 'WAZOBIA_95' | 'EKO_FUJI' | 'HIGHLIFE' = 'WAZOBIA_95';
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private step: number = 0;
  private volume: number = 0.25;
  private cachedShakerBuffer: AudioBuffer | null = null;
  private visibilityListenerBound: boolean = false;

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
          } else if (document.visibilityState === 'visible' && this.isPlaying && !this.isMuted) {
            if (this.ctx.state === 'suspended') {
              this.ctx.resume().catch(() => {});
            }
          }
        } catch {}
      });
    } catch {}
  }

  private initCtx() {
    try {
      this.bindVisibilityListener();
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (typeof AudioCtxClass !== 'function') return;
        this.ctx = new AudioCtxClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended' && !this.isMuted) {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      this.ctx = null;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    try {
      if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
      }
    } catch {}
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.05);
      }
    } catch {}
  }

  public setStation(station: 'WAZOBIA_95' | 'EKO_FUJI' | 'HIGHLIFE') {
    this.currentStation = station;
  }

  public getStation() {
    return this.currentStation;
  }

  public isRadioPlaying() {
    return this.isPlaying;
  }

  public togglePlay(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    this.initCtx();
    if (this.isPlaying || !this.ctx) return;
    this.isPlaying = true;
    this.step = 0;

    const tempoMs = this.currentStation === 'WAZOBIA_95' ? 140 : this.currentStation === 'EKO_FUJI' ? 120 : 160;

    this.timerId = window.setInterval(() => {
      this.tick();
    }, tempoMs);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private autoDisconnect(source: AudioScheduledSourceNode, ...nodes: AudioNode[]) {
    source.onended = () => {
      try {
        source.disconnect();
        for (const n of nodes) n.disconnect();
      } catch {}
    };
  }

  private tick() {
    if (!this.ctx || !this.masterGain || this.ctx.state === 'closed') {
      this.stop();
      return;
    }
    if (this.isMuted || this.ctx.state !== 'running') return;
    try {
      const t = this.ctx.currentTime;
      const stepInBar = this.step % 16;

      // 1. Bassline (Syncopated Afrobeat bass)
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10 || stepInBar === 12) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';

        const freqs = this.currentStation === 'WAZOBIA_95'
          ? [65.41, 73.42, 87.31, 98.0] // C2, D2, F2, G2
          : this.currentStation === 'EKO_FUJI'
          ? [55.0, 65.41, 82.41, 73.42] // A1, C2, E2, D2
          : [58.27, 65.41, 77.78, 87.31]; // Bb1, C2, Eb2, F2

        const f = freqs[Math.floor(this.step / 4) % freqs.length];
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

        osc.connect(gain);
        gain.connect(this.masterGain);
        this.autoDisconnect(osc, gain);
        osc.start(t);
        osc.stop(t + 0.2);
      }

      // 2. Afrobeat Clave / Rimshot / Talking Drum hit
      if (stepInBar === 0 || stepInBar === 4 || stepInBar === 7 || stepInBar === 10 || stepInBar === 14) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(140, t + 0.08);

        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

        osc.connect(gain);
        gain.connect(this.masterGain);
        this.autoDisconnect(osc, gain);
        osc.start(t);
        osc.stop(t + 0.1);
      }

      // 3. Shaker / Shekere rhythm (continuous high frequency sizzle)
      if (this.step % 2 === 0) {
        if (!this.cachedShakerBuffer || this.cachedShakerBuffer.sampleRate !== this.ctx.sampleRate) {
          const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.04));
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < buf.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.01));
          }
          this.cachedShakerBuffer = buf;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.cachedShakerBuffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

        noise.connect(gain);
        gain.connect(this.masterGain);
        this.autoDisconnect(noise, gain);
        noise.start(t);
        noise.stop(t + 0.05);
      }

      // 4. Brass / Horn Stabs (Iconic Fela/Burna style brass riff)
      if (stepInBar === 6 || stepInBar === 14) {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';

        const root = this.currentStation === 'WAZOBIA_95' ? 261.63 : 220.0;
        osc1.frequency.setValueAtTime(root, t);
        osc2.frequency.setValueAtTime(root * 1.25, t);

        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.masterGain);
        this.autoDisconnect(osc1, gain);
        this.autoDisconnect(osc2);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.25);
        osc2.stop(t + 0.25);
      }

      this.step = (this.step + 1) % 65536;
    } catch {}
  }
}

export const afrobeatRadio = new AfrobeatRadioEngine();
