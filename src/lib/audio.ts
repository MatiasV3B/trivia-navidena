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
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private muted = false;

  private decks: [HTMLAudioElement | null, HTMLAudioElement | null] = [null, null];
  private activeDeckIdx: 0 | 1 = 0;
  private trackIndex = 0;
  private ducked = false;
  private crossfading = false;
  private fadeTimer: number | null = null;
  private onTrackChangeCallback: ((title: string) => void) | null = null;

  private targetVolume(): number {
    return this.ducked ? 0.55 : 1.0;
  }

  private ensureGraph(): { ctx: AudioContext; dry: GainNode; wet: GainNode } | null {
    if (this.muted || typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.95, ctx.currentTime);

      const dry = ctx.createGain();
      dry.gain.setValueAtTime(0.85, ctx.currentTime);

      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.28, ctx.currentTime);

      const irLen = Math.floor(ctx.sampleRate * 1.2);
      const irBuffer = ctx.createBuffer(2, irLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = irBuffer.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.4);
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = irBuffer;

      dry.connect(compressor);
      wet.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.dryGain = dry;
      this.wetGain = wet;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return {
      ctx: this.ctx,
      dry: this.dryGain!,
      wet: this.wetGain!,
    };
  }

  private createDeck(deckIdx: 0 | 1): HTMLAudioElement {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = false;

    audio.addEventListener('timeupdate', () => {
      if (this.activeDeckIdx !== deckIdx || this.crossfading || this.muted) return;
      if (
        Number.isFinite(audio.duration) &&
        audio.duration > 5 &&
        audio.currentTime >= audio.duration - 1.5
      ) {
        this.transitionToNextTrack(1200);
      }
    });

    audio.addEventListener('ended', () => {
      if (this.activeDeckIdx !== deckIdx || this.crossfading || this.muted) return;
      this.transitionToNextTrack(350);
    });

    audio.addEventListener('error', () => {
      if (this.activeDeckIdx !== deckIdx || this.muted) return;
      this.transitionToNextTrack(200);
    });

    return audio;
  }

  private ensureDecks(): [HTMLAudioElement, HTMLAudioElement] | null {
    if (typeof window === 'undefined') return null;
    if (!this.decks[0]) this.decks[0] = this.createDeck(0);
    if (!this.decks[1]) this.decks[1] = this.createDeck(1);
    return [this.decks[0], this.decks[1]];
  }

  private transitionToNextTrack(durationMs: number): void {
    const decks = this.ensureDecks();
    if (!decks) return;

    this.crossfading = true;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const outgoing = decks[this.activeDeckIdx];
    const nextDeckIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
    const incoming = decks[nextDeckIdx];

    this.trackIndex = (this.trackIndex + 1) % HOLIDAY_PLAYLIST.length;
    const nextTrack = HOLIDAY_PLAYLIST[this.trackIndex];
    this.activeDeckIdx = nextDeckIdx;
    this.onTrackChangeCallback?.(nextTrack.title);

    incoming.src = nextTrack.url;
    incoming.currentTime = 0;
    incoming.volume = 0;
    incoming.load();

    if (!this.muted) {
      void incoming.play().catch(() => undefined);
    }

    const steps = 16;
    const stepMs = Math.max(20, Math.round(durationMs / steps));
    const startOutVol = outgoing.volume;
    let step = 0;

    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const progress = Math.min(1, step / steps);
      const target = this.targetVolume();

      incoming.volume = this.muted ? 0 : target * progress;
      outgoing.volume = Math.max(0, startOutVol * (1 - progress));

      if (progress >= 1) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        outgoing.pause();
        outgoing.currentTime = 0;
        this.crossfading = false;
      }
    }, stepMs);
  }

  getCurrentTrackTitle(): string {
    return HOLIDAY_PLAYLIST[this.trackIndex].title;
  }

  onTrackChange(cb: (title: string) => void): void {
    this.onTrackChangeCallback = cb;
  }

  unlock(): void {
    this.ensureGraph();
    const decks = this.ensureDecks();
    if (!decks || this.muted) return;

    const active = decks[this.activeDeckIdx];
    if (!active.src) {
      active.src = HOLIDAY_PLAYLIST[this.trackIndex].url;
      active.load();
    }
    active.volume = this.targetVolume();
    if (active.paused) {
      void active.play().catch(() => undefined);
    }
  }

  nextTrack(): string {
    this.transitionToNextTrack(400);
    return HOLIDAY_PLAYLIST[this.trackIndex].title;
  }

  setDucked(ducked: boolean): void {
    this.ducked = ducked;
    const active = this.decks[this.activeDeckIdx];
    if (active && !this.crossfading) {
      active.volume = this.targetVolume();
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.95, this.ctx.currentTime);
    }
    const active = this.decks[this.activeDeckIdx];
    const other = this.decks[this.activeDeckIdx === 0 ? 1 : 0];
    if (muted) {
      active?.pause();
      other?.pause();
    } else if (active) {
      if (!active.src) {
        active.src = HOLIDAY_PLAYLIST[this.trackIndex].url;
        active.load();
      }
      active.volume = this.targetVolume();
      void active.play().catch(() => undefined);
    }
  }

  private playCelesta(freq: number, durationSec: number, volume = 0.24, delaySec = 0): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    const { ctx, dry, wet } = graph;
    const t = ctx.currentTime + delaySec;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const env = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, t);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, t);
    modGain.gain.setValueAtTime(freq * 0.45, t);
    modGain.gain.exponentialRampToValueAtTime(1, t + 0.14);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(dry);
    env.connect(wet);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + durationSec + 0.03);
    mod.stop(t + durationSec + 0.03);
  }

  private playWarmBrass(freq: number, durationSec: number, volume = 0.16, delaySec = 0): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    const { ctx, dry, wet } = graph;
    const t = ctx.currentTime + delaySec;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 1.004, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(1850, t + 0.09);
    filter.frequency.exponentialRampToValueAtTime(750, t + durationSec);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + 0.04);
    env.gain.setValueAtTime(volume * 0.8, t + durationSec * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(dry);
    env.connect(wet);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + durationSec + 0.04);
    osc2.stop(t + durationSec + 0.04);
  }

  private playPercHit(startFreq: number, endFreq: number, durationSec: number, volume = 0.28, delaySec = 0): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    const { ctx, dry } = graph;
    const t = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + durationSec);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    osc.connect(env);
    env.connect(dry);
    osc.start(t);
    osc.stop(t + durationSec + 0.02);
  }

  private playSleighBells(durationSec = 0.22, volume = 0.14, delaySec = 0): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    const { ctx, dry, wet } = graph;
    const t = ctx.currentTime + delaySec;

    const len = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(7600, t);
    filter.Q.setValueAtTime(3.2, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dry);
    gain.connect(wet);
    src.start(t);
  }

  playPlayerJoin(): void {
    this.playCelesta(659.25, 0.2, 0.18, 0);
    this.playCelesta(880, 0.3, 0.2, 0.07);
  }

  playCountdown(step: number): void {
    const freq = step <= 1 ? 1046.5 : step === 2 ? 783.99 : 659.25;
    this.playPercHit(160, 65, 0.11, 0.22, 0);
    this.playCelesta(freq, 0.36, 0.24, 0);
    if (step <= 1) {
      this.playSleighBells(0.28, 0.14, 0.02);
    }
  }

  playTick(urgent: boolean): void {
    if (urgent) {
      this.playPercHit(140, 52, 0.12, 0.32, 0);
      this.playCelesta(1174.66, 0.14, 0.16, 0);
      this.playSleighBells(0.14, 0.1, 0.03);
    } else {
      this.playPercHit(760, 420, 0.032, 0.14, 0);
    }
  }

  playReveal(hasCorrect: boolean): void {
    if (hasCorrect) {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
      notes.forEach((f, idx) => {
        this.playCelesta(f, 0.45, 0.22, idx * 0.055);
      });
      this.playWarmBrass(261.63, 0.65, 0.14, 0.05);
      this.playWarmBrass(392.0, 0.65, 0.12, 0.08);
      this.playSleighBells(0.35, 0.14, 0.12);
    } else {
      this.playPercHit(392, 340, 0.22, 0.22, 0);
      this.playPercHit(311.13, 270, 0.26, 0.2, 0.14);
      this.playPercHit(261.63, 220, 0.35, 0.18, 0.28);
    }
  }

  playPodiumFanfare(): void {
    this.playPercHit(115, 58, 0.3, 0.36, 0);
    const brass = [
      { f: 261.63, d: 0.24, t: 0 },
      { f: 329.63, d: 0.24, t: 0.14 },
      { f: 392.0, d: 0.24, t: 0.28 },
      { f: 523.25, d: 0.55, t: 0.42 },
      { f: 392.0, d: 0.24, t: 0.78 },
      { f: 523.25, d: 0.95, t: 0.96 },
    ];
    for (const b of brass) {
      this.playWarmBrass(b.f, b.d, 0.18, b.t);
      this.playCelesta(b.f * 2, b.d + 0.15, 0.24, b.t);
    }
    this.playSleighBells(0.45, 0.16, 0.42);
    this.playSleighBells(0.55, 0.18, 0.96);
  }

  playFireworkPop(): void {
    const graph = this.ensureGraph();
    if (!graph) return;
    const { ctx, dry, wet } = graph;
    const now = ctx.currentTime;

    this.playPercHit(115, 32, 0.24, 0.38, 0);

    const len = Math.floor(ctx.sampleRate * 0.32);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const decay = Math.exp(-i / (ctx.sampleRate * 0.08));
      const crackle = Math.random() > 0.94 ? 1.8 : 0.45;
      data[i] = (Math.random() * 2 - 1) * decay * crackle;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dry);
    gain.connect(wet);
    noise.start(now);

    this.playCelesta(1567.98, 0.22, 0.12, 0.03);
  }
}

export const holidayAudio = new HolidayAudioEngine();
