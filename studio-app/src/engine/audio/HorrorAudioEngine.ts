/**
 * HorrorAudioEngine.ts (v2.0)
 * 100% Procedural Web Audio API soundscape & horror foley engine — zero external MP3/WAV files.
 * Includes: rain on ngói âm dương tiles, 60Hz fluorescent hum, creaking lim wood,
 * low đàn bầu drone, heartbeat BPM, trailer sub-drop, bronze temple bell, thunder clap,
 * door slam, stereo-panned whisper (left -> right), typewriter whisper ticks, footsteps.
 */
import type { LightingStateId } from '../../data/studioData';

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private humGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private heartbeatTimer: number | null = null;
  private creakTimer: number | null = null;
  private isPlaying = false;
  private currentState: LightingStateId = 'dusk_rain';
  private volume = 0.58;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.setupRainLayer();
      this.setupFluorescentHum();
      this.setupFolkDrone();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(state: LightingStateId): void {
    this.currentState = state;
    const ctx = this.ensureContext();
    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain!.gain.cancelScheduledValues(now);
    this.masterGain!.gain.linearRampToValueAtTime(this.volume, now + 0.75);
    this.applyState(state);
    this.startPeriodicEvents();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.creakTimer !== null) {
      window.clearInterval(this.creakTimer);
      this.creakTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
  }

  public isActive(): boolean {
    return this.isPlaying;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.isPlaying && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public applyState(state: LightingStateId): void {
    this.currentState = state;
    if (!this.ctx || !this.rainGain || !this.humGain || !this.droneGain) return;
    const now = this.ctx.currentTime;
    if (state === 'dusk_rain') {
      this.rainGain.gain.setTargetAtTime(0.32, now, 0.6);
      this.humGain.gain.setTargetAtTime(0.068, now, 0.5);
      this.droneGain.gain.setTargetAtTime(0.06, now, 0.8);
    } else if (state === 'midnight_lamp') {
      this.rainGain.gain.setTargetAtTime(0.42, now, 0.6);
      this.humGain.gain.setTargetAtTime(0.032, now, 0.5);
      this.droneGain.gain.setTargetAtTime(0.15, now, 0.8);
    } else {
      this.rainGain.gain.setTargetAtTime(0.24, now, 0.6);
      this.humGain.gain.setTargetAtTime(0.004, now, 0.5);
      this.droneGain.gain.setTargetAtTime(0.24, now, 0.8);
    }
    if (this.isPlaying) {
      this.restartHeartbeat();
    }
  }

  public playFlashlightClick(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playHotspotChime(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(196, now + 1.2);
    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.35);
  }

  public playTypewriterTick(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240 + Math.random() * 140, now);
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playBronzeBell(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    [138.6, 277.2, 415.3, 523.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const amp = [0.28, 0.14, 0.08, 0.04][i];
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2 - i * 0.6);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 4.4);
    });
  }

  public playSubDrop(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 1.45);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  public playLightningThunder(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const len = ctx.sampleRate * 2.2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.72));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(95, now + 1.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public playDoorSlam(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.24);
    g.gain.setValueAtTime(0.55, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
    this.playSubDrop();
  }

  /** Stereo-panned breath/whisper sweeping behind player head (Left -> Right). */
  public playSpatialWhisper(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const len = ctx.sampleRate * 2.4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(950, now);
    bp.frequency.linearRampToValueAtTime(1650, now + 1.2);
    bp.frequency.linearRampToValueAtTime(720, now + 2.3);
    bp.Q.value = 3.2;

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    src.connect(bp);
    if (panner) {
      panner.pan.setValueAtTime(-0.92, now);
      panner.pan.linearRampToValueAtTime(0.92, now + 2.3);
      bp.connect(panner);
      panner.connect(g);
    } else {
      bp.connect(g);
    }
    g.connect(this.masterGain);
    src.start(now);
  }

  public playFootstep(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92 + Math.random() * 20, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playPickup(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.exponentialRampToValueAtTime(523, now + 0.18);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playChainUnlock(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [880, 1140, 620].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      g.gain.setValueAtTime(0.08, now + idx * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.14);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.16);
    });
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private setupRainLayer(): void {
    const ctx = this.ctx!;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.45;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.55;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.25;
    noise.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain!);
    noise.start();
  }

  private setupFluorescentHum(): void {
    const ctx = this.ctx!;
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.05;
    const osc60 = ctx.createOscillator();
    osc60.type = 'sawtooth';
    osc60.frequency.value = 60;
    const osc120 = ctx.createOscillator();
    osc120.type = 'sine';
    osc120.frequency.value = 120;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 280;
    osc60.connect(lp);
    osc120.connect(lp);
    lp.connect(this.humGain);
    this.humGain.connect(this.masterGain!);
    osc60.start();
    osc120.start();
  }

  private setupFolkDrone(): void {
    const ctx = this.ctx!;
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.08;
    const base = ctx.createOscillator();
    base.type = 'triangle';
    base.frequency.value = 55;
    const fifth = ctx.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 82.4;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 1.6;
    lfo.connect(lfoAmt);
    lfoAmt.connect(fifth.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;
    base.connect(lp);
    fifth.connect(lp);
    lp.connect(this.droneGain);
    this.droneGain.connect(this.masterGain!);
    base.start();
    fifth.start();
    lfo.start();
  }

  private startPeriodicEvents(): void {
    this.restartHeartbeat();
    if (this.creakTimer !== null) window.clearInterval(this.creakTimer);
    this.creakTimer = window.setInterval(() => {
      if (this.isPlaying) this.triggerWoodCreak();
    }, 9500);
  }

  private restartHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    const bpm = this.currentState === 'dusk_rain' ? 0 : this.currentState === 'midnight_lamp' ? 64 : 92;
    if (bpm <= 0) return;
    this.heartbeatTimer = window.setInterval(() => {
      if (this.isPlaying) this.triggerHeartbeatThump();
    }, Math.round((60 / bpm) * 1000));
  }

  private triggerHeartbeatThump(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const amp = this.currentState === 'ghost_hour' ? 0.34 : 0.18;
    [{ t: 0, f: 52, gain: amp }, { t: 0.17, f: 44, gain: amp * 0.65 }].forEach((b) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(b.f, now + b.t);
      osc.frequency.exponentialRampToValueAtTime(28, now + b.t + 0.14);
      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.gain, now + b.t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + 0.18);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + b.t);
      osc.stop(now + b.t + 0.2);
    });
  }

  private triggerWoodCreak(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    const f0 = 140 + Math.random() * 80;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.linearRampToValueAtTime(f0 * 1.45, now + 0.42);
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 6.5;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);
  }
}

export const horrorAudio = new HorrorAudioEngine();
