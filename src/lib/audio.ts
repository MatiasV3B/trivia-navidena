class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  unlock(): void {
    this.ensureContext();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playCountdown(step: number): void {
    const freq = step <= 1 ? 880 : step === 2 ? 660 : 523.25;
    this.playTone(freq, 0.18, 'triangle', 0.16);
  }

  playTick(urgent: boolean): void {
    if (urgent) {
      this.playTone(1046.5, 0.07, 'triangle', 0.15);
      this.playTone(1318.5, 0.06, 'sine', 0.1, 0.12);
    } else {
      this.playTone(620, 0.05, 'sine', 0.07);
    }
  }

  playReveal(hasCorrect: boolean): void {
    if (hasCorrect) {
      this.playTone(523.25, 0.22, 'triangle', 0.14, 0);
      this.playTone(659.25, 0.22, 'triangle', 0.14, 0.09);
      this.playTone(783.99, 0.28, 'triangle', 0.16, 0.18);
      this.playTone(1046.5, 0.42, 'sine', 0.16, 0.27);
    } else {
      this.playTone(392, 0.2, 'sine', 0.12, 0);
      this.playTone(311.13, 0.35, 'sine', 0.12, 0.16);
    }
  }

  playPodiumFanfare(): void {
    const notes = [
      { f: 523.25, d: 0.16, t: 0 },
      { f: 659.25, d: 0.16, t: 0.14 },
      { f: 783.99, d: 0.16, t: 0.28 },
      { f: 1046.5, d: 0.36, t: 0.42 },
      { f: 783.99, d: 0.16, t: 0.72 },
      { f: 1046.5, d: 0.65, t: 0.88 },
    ];
    for (const n of notes) {
      this.playTone(n.f, n.d, 'triangle', 0.16, n.t);
    }
  }
}

export const holidayAudio = new HolidayAudioEngine();
