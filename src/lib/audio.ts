export interface HolidayTrack {
  id: string;
  title: string;
  url: string;
}

export const HOLIDAY_PLAYLIST: readonly HolidayTrack[] = [
  { id: 'wish-you', title: 'We Wish You a Merry Christmas', url: '/audio/wish-you.mp3' },
  { id: 'jingle-bells', title: 'Jingle Bells', url: '/audio/jingle-bells.mp3' },
  { id: 'deck-the-halls', title: 'Deck the Halls', url: '/audio/deck-the-halls.mp3' },
] as const;

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgMusic: HTMLAudioElement | null = null;
  private trackIndex = 0;
  private ducked = false;
  private onTrackChangeCallback: ((title: string) => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureMusic(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgMusic) {
      const audio = new Audio(HOLIDAY_PLAYLIST[this.trackIndex].url);
      audio.loop = false;
      audio.volume = this.ducked ? 0.14 : 0.3;
      audio.preload = 'auto';
      audio.addEventListener('ended', () => {
        this.nextTrack();
      });
      this.bgMusic = audio;
    }
    return this.bgMusic;
  }

  getCurrentTrackTitle(): string {
    return HOLIDAY_PLAYLIST[this.trackIndex].title;
  }

  onTrackChange(cb: (title: string) => void): void {
    this.onTrackChangeCallback = cb;
  }

  unlock(): void {
    this.ensureContext();
    const bg = this.ensureMusic();
    if (bg && !this.muted) {
      bg.volume = this.ducked ? 0.14 : 0.3;
      void bg.play().catch(() => {
        // Autoplay puede requerir otra interacción del usuario
      });
    }
  }

  nextTrack(): string {
    this.trackIndex = (this.trackIndex + 1) % HOLIDAY_PLAYLIST.length;
    const track = HOLIDAY_PLAYLIST[this.trackIndex];
    const bg = this.ensureMusic();
    if (bg) {
      bg.src = track.url;
      bg.volume = this.ducked ? 0.14 : 0.3;
      if (!this.muted) {
        void bg.play().catch(() => undefined);
      }
    }
    this.onTrackChangeCallback?.(track.title);
    return track.title;
  }

  setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (this.bgMusic) {
      this.bgMusic.volume = ducked ? 0.1 : 0.3;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgMusic) {
      if (muted) {
        this.bgMusic.pause();
      } else {
        this.bgMusic.volume = this.ducked ? 0.1 : 0.3;
        void this.bgMusic.play().catch(() => undefined);
      }
    }
  }

  private playChime(freq: number, durationSec: number, volume = 0.14, delaySec = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.28, now + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.65);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(ctx.destination);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.02);
    overtone.stop(now + durationSec + 0.02);
  }

  playCountdown(step: number): void {
    const freq = step <= 1 ? 1046.5 : step === 2 ? 783.99 : 659.25;
    this.playChime(freq, 0.24, 0.15);
  }

  playTick(urgent: boolean): void {
    if (urgent) {
      this.playChime(1174.66, 0.09, 0.13);
      this.playChime(1567.98, 0.08, 0.09, 0.11);
    } else {
      this.playChime(740, 0.06, 0.055);
    }
  }

  playReveal(hasCorrect: boolean): void {
    if (hasCorrect) {
      this.playChime(523.25, 0.3, 0.13, 0);
      this.playChime(659.25, 0.3, 0.13, 0.08);
      this.playChime(783.99, 0.34, 0.14, 0.16);
      this.playChime(1046.5, 0.55, 0.16, 0.24);
    } else {
      this.playChime(392, 0.24, 0.11, 0);
      this.playChime(311.13, 0.4, 0.1, 0.15);
    }
  }

  playPodiumFanfare(): void {
    const notes = [
      { f: 523.25, d: 0.22, t: 0 },
      { f: 659.25, d: 0.22, t: 0.14 },
      { f: 783.99, d: 0.22, t: 0.28 },
      { f: 1046.5, d: 0.42, t: 0.42 },
      { f: 783.99, d: 0.2, t: 0.72 },
      { f: 1046.5, d: 0.75, t: 0.88 },
    ];
    for (const n of notes) {
      this.playChime(n.f, n.d, 0.16, n.t);
    }
  }
}

export const holidayAudio = new HolidayAudioEngine();
