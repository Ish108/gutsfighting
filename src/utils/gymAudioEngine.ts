/**
 * Zero-dependency Web Audio API procedural soundscape for Guts Boxing & MMA.
 * Synthesizes warm low-pass filtered heavy-bag leather thuds, subtle rope rhythm,
 * quiet room air, and an authentic aged-brass ring bell chime.
 */
class GymAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private running = false;
  private timers: number[] = [];
  private roomSource: AudioBufferSourceNode | null = null;
  private visibilityBound = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.0);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.visibilityBound) {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', this.handleVisibility);
    }

    return this.ctx;
  }

  private handleVisibility = () => {
    if (!this.ctx || !this.masterGain || !this.running) return;
    const now = this.ctx.currentTime;
    if (document.hidden) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
    } else {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.42, now, 0.15);
    }
  };

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.6;
    }
    return buffer;
  }

  public ringBell(volume = 0.24): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const partials = [
      { freq: 622, amp: 1.0, decay: 2.3 },
      { freq: 1248, amp: 0.42, decay: 1.5 },
      { freq: 1718, amp: 0.26, decay: 1.1 },
      { freq: 2536, amp: 0.15, decay: 0.72 },
      { freq: 3380, amp: 0.08, decay: 0.45 },
    ];

    const bellBus = ctx.createGain();
    bellBus.gain.setValueAtTime(volume, now);
    bellBus.connect(ctx.destination);

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp * 0.22, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(bellBus);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  private playBagThud(intensity = 1): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.running || document.hidden) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Sub leather body thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(98 + Math.random() * 14, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.24 * intensity, now + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(210, now);

    osc.connect(lowpass);
    lowpass.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);

    // Filtered leather glove slap transient
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(340 + Math.random() * 110, now);
    bandpass.Q.value = 1.4;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.14 * intensity, now + 0.005);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    noise.connect(bandpass);
    bandpass.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now, Math.random() * 1.2, 0.12);
  }

  private playRopeWhip(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.running || document.hidden) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450 + Math.random() * 250, now);
    filter.Q.value = 2.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now, Math.random() * 1.5, 0.06);
  }

  private scheduleBagCombo = () => {
    if (!this.running) return;
    const comboType = Math.random();
    if (comboType < 0.45) {
      // Crisp 1-2 jab-cross
      this.playBagThud(0.75);
      const t2 = window.setTimeout(() => this.playBagThud(1.0), 215 + Math.random() * 45);
      this.timers.push(t2);
    } else if (comboType < 0.8) {
      // 1-2-3 hook finish
      this.playBagThud(0.68);
      const t2 = window.setTimeout(() => this.playBagThud(0.84), 195 + Math.random() * 35);
      const t3 = window.setTimeout(() => this.playBagThud(1.08), 460 + Math.random() * 60);
      this.timers.push(t2, t3);
    } else {
      // Heavy single body shot
      this.playBagThud(1.1);
    }

    const nextDelay = 1650 + Math.random() * 1700;
    const nextTimer = window.setTimeout(this.scheduleBagCombo, nextDelay);
    this.timers.push(nextTimer);
  };

  private scheduleRopeBeat = () => {
    if (!this.running) return;
    this.playRopeWhip();
    const nextTimer = window.setTimeout(this.scheduleRopeBeat, 460 + Math.random() * 30);
    this.timers.push(nextTimer);
  };

  public start(): void {
    if (this.running) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    this.running = true;
    const now = ctx.currentTime;

    // Quiet warm room-tone air bed
    const room = ctx.createBufferSource();
    room.buffer = this.noiseBuffer;
    room.loop = true;

    const roomFilter = ctx.createBiquadFilter();
    roomFilter.type = 'lowpass';
    roomFilter.frequency.value = 180;

    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.04;

    room.connect(roomFilter);
    roomFilter.connect(roomGain);
    roomGain.connect(this.masterGain);
    room.start(now);
    this.roomSource = room;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(0.42, now + 0.35);

    this.ringBell(0.22);

    const startBags = window.setTimeout(this.scheduleBagCombo, 720);
    const startRope = window.setTimeout(this.scheduleRopeBeat, 360);
    this.timers.push(startBags, startRope);
  }

  public stop(): void {
    if (!this.running) return;
    this.running = false;
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
    }

    if (this.roomSource) {
      const src = this.roomSource;
      this.roomSource = null;
      window.setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // already stopped
        }
      }, 220);
    }
  }

  public toggle(): boolean {
    if (this.running) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public playComboCue(style: 'jab-cross' | 'hook-burst' | 'heavy-bag' | 'bell'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    if (style === 'bell') {
      this.ringBell(0.24);
      return;
    }

    const hit = (delaySec: number, power: number, pitchBoost = 0) => {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(104 + pitchBoost, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);

      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(0.32 * power, now + 0.006);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, now);

      osc.connect(lp);
      lp.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420 + pitchBoost * 6, now);
      bp.Q.value = 1.5;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.22 * power, now + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now, Math.random() * 1.1, 0.11);
    };

    if (style === 'jab-cross') {
      hit(0, 0.78, 16);
      hit(0.19, 1.05, 0);
    } else if (style === 'hook-burst') {
      hit(0, 0.75, 18);
      hit(0.16, 0.9, 8);
      hit(0.36, 1.15, -8);
    } else {
      hit(0, 1.2, -14);
    }
  }

  public isPlaying(): boolean {
    return this.running;
  }
}

export const gymAudioEngine = new GymAudioEngine();

