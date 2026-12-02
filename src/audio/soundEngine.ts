/**
 * Web Audio API Procedural Sound Engine for Danfo Express
 * Synthesizes Danfo air horn, engine revs, conductor door slap, coins, and sirens.
 */

class DanfoSoundEngine {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private isMuted: boolean = false;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.engineGain) {
      this.engineGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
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
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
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

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Windshield wiper sweep squeak across glass
   */
  public playWiperSweep() {
    if (this.isMuted) return;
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

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Pothole heavy thud and suspension rattle ("GBUUUM!")
   */
  public playPotholeThud() {
    if (this.isMuted) return;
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

    osc.start(t);
    osc.stop(t + 0.3);
  }

  /**
   * Water puddle splash for flood roads
   */
  public playSplash() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * (i / buffer.length));
    }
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
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.02));
    }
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

    osc.start(t);
    noise.start(t);
    osc.stop(t + 0.12);
    noise.stop(t + 0.12);

    // Double slap for authentic Lagos rhythm
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
      const t2 = this.ctx.currentTime;
      const osc2 = this.ctx.createOscillator();
      const noise2 = this.ctx.createBufferSource();
      const buffer2 = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.08, this.ctx.sampleRate);
      const data2 = buffer2.getChannelData(0);
      for (let i = 0; i < buffer2.length; i++) {
        data2[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.02));
      }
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
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    
    // 1. Sliding roller rumble
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.28, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * (i / buffer.length));
    }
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
    noise.start(t);
    noise.stop(t + 0.28);

    // 2. Heavy metal latch clunk
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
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
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.35, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
    }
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

    noise.start(t);
    noise.stop(t + 0.35);
  }

  /**
   * Passenger boarding footsteps and fare payment
   */
  public playPassengerBoarding() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    this.playFootstep();
    setTimeout(() => {
      this.playCoin();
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

    osc.start(t);
    osc.stop(t + 0.25);
  }

  /**
   * Brake screech sound
   */
  public playBrake() {
    if (this.isMuted) return;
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

    osc.start(t);
    osc.stop(t + 0.22);
  }

  /**
   * Bump or crash sound on obstacle impact
   */
  public playCrash() {
    if (this.isMuted) return;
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

    osc.start(t);
    osc.stop(t + 0.3);
  }

  private isEngineRunningState: boolean = false;

  /**
   * Dynamic engine tone update based on speed (km/h) and gear
   * Cleanly transitions to a smooth low-pitch mechanical whine in Reverse ('R')
   */
  public updateEngine(speedKmH: number, gear: string = 'D') {
    if (this.isMuted || !this.isEngineRunningState) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      return;
    }
    this.initCtx();
    if (!this.ctx) return;

    if (!this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setValueAtTime(50, this.ctx.currentTime);
      this.engineGain.gain.setValueAtTime(0.02, this.ctx.currentTime);

      this.engineOsc.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();
    }

    if (this.engineOsc && this.engineGain) {
      if (gear === 'R') {
        // Reverse gear: Clean, low-pitched mechanical transmission whine & low idle purr (no harsh high revs!)
        const reverseFreq = 52 + Math.min(36, (speedKmH / 25) * 32);
        const reverseVol = 0.03 + Math.min(0.035, (speedKmH / 25) * 0.025);
        this.engineOsc.frequency.setTargetAtTime(reverseFreq, this.ctx.currentTime, 0.06);
        this.engineGain.gain.setTargetAtTime(reverseVol, this.ctx.currentTime, 0.06);
      } else if (gear === 'N' || gear === 'P') {
        // Smooth resting idle
        this.engineOsc.frequency.setTargetAtTime(48, this.ctx.currentTime, 0.08);
        this.engineGain.gain.setTargetAtTime(0.02, this.ctx.currentTime, 0.08);
      } else {
        // Forward drive revs
        const targetFreq = 48 + Math.min(195, (speedKmH / 100) * 135);
        const targetVol = 0.02 + Math.min(0.07, (speedKmH / 100) * 0.06);
        this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.04);
        this.engineGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.04);
      }
    }
  }

  public stopEngine() {
    this.isEngineRunningState = false;
    if (this.engineGain && this.ctx) {
      this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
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

      // 0. Heavy key-turn ignition relay click & mechanical dash thunk
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(980, t);
      clickOsc.frequency.exponentialRampToValueAtTime(140, t + 0.04);
      clickGain.gain.setValueAtTime(0.38, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      clickOsc.start(t);
      clickOsc.stop(t + 0.055);

      // 0b. Bandpass-filtered noise buffer for realistic starter gear whine + belt chirp + air intake
      const noiseBufLen = Math.floor(this.ctx.sampleRate * 0.95);
      const noiseBuf = this.ctx.createBuffer(1, noiseBufLen, this.ctx.sampleRate);
      const noiseData = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseBufLen; i++) {
        noiseData[i] = (Math.random() * 2 - 1);
      }

      const starterNoise = this.ctx.createBufferSource();
      starterNoise.buffer = noiseBuf;
      const starterBand = this.ctx.createBiquadFilter();
      starterBand.type = 'bandpass';
      starterBand.frequency.setValueAtTime(1150, t + 0.04);
      starterBand.frequency.linearRampToValueAtTime(1750, t + 0.56);
      starterBand.Q.value = 3.2;
      const starterNoiseGain = this.ctx.createGain();
      starterNoiseGain.gain.setValueAtTime(0.14, t + 0.04);
      starterNoiseGain.gain.linearRampToValueAtTime(0.22, t + 0.45);
      starterNoiseGain.gain.exponentialRampToValueAtTime(0.002, t + 0.68);
      starterNoise.connect(starterBand);
      starterBand.connect(starterNoiseGain);
      starterNoiseGain.connect(this.ctx.destination);
      starterNoise.start(t + 0.04);
      starterNoise.stop(t + 0.72);

      // 1. Starter motor electrical armature whine
      const starterOsc = this.ctx.createOscillator();
      const starterGain = this.ctx.createGain();
      starterOsc.type = 'sawtooth';
      starterOsc.frequency.setValueAtTime(215, t + 0.04);
      starterOsc.frequency.linearRampToValueAtTime(340, t + 0.54);
      starterGain.gain.setValueAtTime(0.09, t + 0.04);
      starterGain.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      starterOsc.connect(starterGain);
      starterGain.connect(this.ctx.destination);
      starterOsc.start(t + 0.04);
      starterOsc.stop(t + 0.6);

      // 2. 5 heavy diesel compression crank pulses ("krr-krr-krr-krr-BROOM!")
      for (let i = 0; i < 5; i++) {
        const ct = t + 0.055 + i * 0.105;
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        sub.type = 'triangle';
        osc.frequency.setValueAtTime(145 - i * 4, ct);
        osc.frequency.exponentialRampToValueAtTime(42, ct + 0.085);
        sub.frequency.setValueAtTime(84, ct);
        sub.frequency.exponentialRampToValueAtTime(30, ct + 0.085);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(580, ct);

        gain.gain.setValueAtTime(0.32, ct);
        gain.gain.exponentialRampToValueAtTime(0.006, ct + 0.095);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(ct);
        sub.start(ct);
        osc.stop(ct + 0.1);
        sub.stop(ct + 0.1);
      }

      // 3. Deep diesel combustion catch, intake whoosh & rev flare ("BROOOOM-purr")
      const catchTime = t + 0.58;
      const exhaustNoise = this.ctx.createBufferSource();
      exhaustNoise.buffer = noiseBuf;
      const exhaustLow = this.ctx.createBiquadFilter();
      exhaustLow.type = 'lowpass';
      exhaustLow.frequency.setValueAtTime(420, catchTime);
      exhaustLow.frequency.exponentialRampToValueAtTime(160, catchTime + 0.65);
      const exhaustGain = this.ctx.createGain();
      exhaustGain.gain.setValueAtTime(0.26, catchTime);
      exhaustGain.gain.exponentialRampToValueAtTime(0.01, catchTime + 0.72);
      exhaustNoise.connect(exhaustLow);
      exhaustLow.connect(exhaustGain);
      exhaustGain.connect(this.ctx.destination);
      exhaustNoise.start(catchTime);
      exhaustNoise.stop(catchTime + 0.75);

      const roar = this.ctx.createOscillator();
      const roarSub = this.ctx.createOscillator();
      const roarFilter = this.ctx.createBiquadFilter();
      const roarGain = this.ctx.createGain();

      roar.type = 'sawtooth';
      roarSub.type = 'triangle';

      // Rev pitch flare up then settles into rugged diesel idle
      roar.frequency.setValueAtTime(54, catchTime);
      roar.frequency.exponentialRampToValueAtTime(185, catchTime + 0.24);
      roar.frequency.exponentialRampToValueAtTime(58, catchTime + 0.78);

      roarSub.frequency.setValueAtTime(38, catchTime);
      roarSub.frequency.exponentialRampToValueAtTime(95, catchTime + 0.24);
      roarSub.frequency.exponentialRampToValueAtTime(34, catchTime + 0.78);

      roarFilter.type = 'lowpass';
      roarFilter.frequency.setValueAtTime(1250, catchTime);
      roarFilter.frequency.linearRampToValueAtTime(420, catchTime + 0.78);

      roarGain.gain.setValueAtTime(0.46, catchTime);
      roarGain.gain.exponentialRampToValueAtTime(0.075, catchTime + 0.84);

      roar.connect(roarFilter);
      roarSub.connect(roarFilter);
      roarFilter.connect(roarGain);
      roarGain.connect(this.ctx.destination);

      roar.start(catchTime);
      roarSub.start(catchTime);
      roar.stop(catchTime + 0.88);
      roarSub.stop(catchTime + 0.88);

      // Start continuous idling engine sound right after
      setTimeout(() => {
        if (!this.isMuted && this.isEngineRunningState) {
          this.updateEngine(0);
        }
      }, 820);
    } else {
      this.isEngineRunningState = false;
      this.stopEngine();

      // Sputtering engine shutdown ("putt-putt-sputter-off")
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, t);
      osc.frequency.exponentialRampToValueAtTime(12, t + 0.45);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
      this.stopEngine();
    }
  }

  /**
   * Walking footstep on asphalt
   */
  public playFootstep() {
    if (this.isMuted) return;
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

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + note.duration + 0.02);
      harmonic.stop(start + note.duration + 0.02);
    });

    // Optional automated QMS voice callout right after the 3-tone bell chime
    if (speakVoice && ticketCode && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setTimeout(() => {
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

    for (let i = 0; i < notesToCount; i++) {
      const noteTime = t + i * 0.028;

      // Short crisp paper snap noise burst
      const buffer = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.018), this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < buffer.length; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (this.ctx.sampleRate * 0.005));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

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
      osc.start(t);
      osc.stop(t + 0.36);
    }
  }
}

export const soundEngine = new DanfoSoundEngine();

