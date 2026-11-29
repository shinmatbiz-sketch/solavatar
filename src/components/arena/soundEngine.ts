/**
 * Web Audio API based procedural 8-bit sound engine for Solavatar 3D Arena.
 * Zero external audio files, zero npm dependencies.
 *
 * Web Audio Autoplay Policy strictly respected:
 * - Default disabled (muted).
 * - Must be explicitly unlocked on user interaction (e.g. toggle button).
 * - Completely safe on SSR / Node / unsupporting environments.
 */

export type ElementalType = 'cyber' | 'void' | 'inferno' | 'solana' | 'glitch' | 'angel';

export function normalizeElementKey(element?: string | null): ElementalType {
  if (!element) return 'glitch';
  const norm = element.trim().toLowerCase();
  if (norm.startsWith('angel')) return 'angel';
  if (norm.includes('cyber') || norm.includes('cyborg')) return 'cyber';
  if (norm.includes('void')) return 'void';
  if (norm.includes('inferno')) return 'inferno';
  if (norm.includes('solana')) return 'solana';
  if (norm.includes('glitch')) return 'glitch';
  return 'glitch';
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  constructor(enabled = false) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (val) {
      this.unlock();
    }
  }

  /**
   * Unlock AudioContext inside a synchronous user gesture callback (click/touch).
   */
  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          (typeof window !== 'undefined' &&
            (window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)) ||
          (typeof AudioContext !== 'undefined' ? AudioContext : null);
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // AudioContext unavailable or blocked by browser policy
    }
  }

  private getActiveCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      this.unlock();
    }
    if (!this.ctx || this.ctx.state !== 'running') {
      return null;
    }
    return this.ctx;
  }

  /**
   * Creates a white noise buffer for crunchy 8-bit sound effects.
   */
  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.floor(sampleRate * durationSec), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Play SE ON feedback chime (two-tone cheerful beep).
   */
  public playToggleOn(): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    } catch {
      // ignore
    }
  }

  /**
   * 8-bit Attack sound (sharp swing/punch with pitch drop).
   */
  public playAttack(): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // ignore
    }
  }

  /**
   * 8-bit Hit sound (impact noise burst, heavier on crit).
   */
  public playHit(isCrit = false): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const duration = isCrit ? 0.25 : 0.14;

      // Noise component
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, duration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isCrit ? 1200 : 800, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isCrit ? 0.35 : 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + duration);

      // Low impact sub-thud
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(isCrit ? 140 : 100, now);
      sub.frequency.exponentialRampToValueAtTime(35, now + duration);

      subGain.gain.setValueAtTime(isCrit ? 0.25 : 0.15, now);
      subGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + duration);
    } catch {
      // ignore
    }
  }

  /**
   * 8-bit Evade / Miss sound (quick airy swish).
   */
  public playEvade(): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 0.18);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.18);
      filter.Q.value = 3.0;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.19);
    } catch {
      // ignore
    }
  }

  /**
   * 6 Elemental Special Skill procedural sounds.
   */
  public playSkill(element?: string | null): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    const elemKey = normalizeElementKey(element);
    const now = ctx.currentTime;

    try {
      switch (elemKey) {
        case 'cyber': {
          // Cyber: Twin laser charge sweep + pulse discharge
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.exponentialRampToValueAtTime(1600, now + 0.18);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.38);

          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.42);
          break;
        }

        case 'void': {
          // Void: Deep gravitational wormhole rumble & distortion burst
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(70, now);
          osc.frequency.linearRampToValueAtTime(130, now + 0.2);
          osc.frequency.exponentialRampToValueAtTime(40, now + 0.5);

          const noise = ctx.createBufferSource();
          noise.buffer = this.createNoiseBuffer(ctx, 0.45);
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(350, now);

          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.2, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(ctx.destination);

          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          osc.stop(now + 0.52);
          noise.start(now);
          noise.stop(now + 0.47);
          break;
        }

        case 'inferno': {
          // Inferno: Roaring flame explosion with sub blast
          const noise = ctx.createBufferSource();
          noise.buffer = this.createNoiseBuffer(ctx, 0.5);
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1500, now);
          filter.frequency.exponentialRampToValueAtTime(150, now + 0.5);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          noise.start(now);
          noise.stop(now + 0.52);
          break;
        }

        case 'solana': {
          // Solana: High voltage twin thunderbolt strike
          const nowTime = now;
          for (let step = 0; step < 2; step++) {
            const t = nowTime + step * 0.12;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(800 - step * 150, t);
            osc.frequency.exponentialRampToValueAtTime(90, t + 0.18);

            gain.gain.setValueAtTime(0.22, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.18);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.19);
          }
          break;
        }

        case 'glitch': {
          // Glitch: Rapid arpeggiated 8-bit chip blips
          const freqs = [350, 720, 240, 980, 520, 1100];
          freqs.forEach((freq, idx) => {
            const t = now + idx * 0.055;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.16, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.052);
          });
          break;
        }

        case 'angel': {
          // Angel: Divine heavenly harp arpeggio (harmonic sines)
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
          notes.forEach((freq, idx) => {
            const t = now + idx * 0.07;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.005, t + 0.45);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.47);
          });
          break;
        }
      }
    } catch {
      // ignore
    }
  }

  /**
   * 8-bit Victory Fanfare (cheerful ascending arpeggio).
   */
  public playVictory(): void {
    const ctx = this.getActiveCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // C5, E5, G5, C6, G5, C6 triumph
      const fanfare = [
        { f: 523.25, d: 0.11 },
        { f: 659.25, d: 0.11 },
        { f: 783.99, d: 0.11 },
        { f: 1046.5, d: 0.28 },
        { f: 783.99, d: 0.11 },
        { f: 1046.5, d: 0.45 },
      ];

      let t = now;
      fanfare.forEach(({ f, d }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + d);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + d + 0.01);
        t += d + 0.02;
      });
    } catch {
      // ignore
    }
  }

  public dispose(): void {
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
  }
}

export function createSoundEngine(enabled = false): SoundEngine {
  return new SoundEngine(enabled);
}
