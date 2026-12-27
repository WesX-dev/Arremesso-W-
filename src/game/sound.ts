import { WeaponKind } from './types';

type WeaponAudioProfile =
  | 'blade_light'
  | 'blade_heavy'
  | 'katana'
  | 'rapier'
  | 'kunai'
  | 'scissors'
  | 'scythe'
  | 'axe'
  | 'hammer'
  | 'mace'
  | 'brick'
  | 'wood_plank'
  | 'wood_log'
  | 'spear'
  | 'trident'
  | 'boomerang'
  | 'explosive_dynamite'
  | 'explosive_barrel'
  | 'flip_flop'
  | 'frying_pan'
  | 'snowball'
  | 'christmas_tree'
  | 'broom'
  | 'flower'
  | 'lotus'
  | 'ankh'
  | 'war_fan'
  | 'medical_bag'
  | 'soccer_ball';

const WEAPON_AUDIO_PROFILES: Record<WeaponKind, WeaponAudioProfile> = {
  knife: 'blade_light',
  sword: 'blade_heavy',
  katana: 'katana',
  rapier: 'rapier',
  kunai: 'kunai',
  scissors: 'scissors',
  reaper_scythe: 'scythe',
  axe: 'axe',
  hammer: 'hammer',
  medieval_mace: 'mace',
  brick: 'brick',
  wood_plank: 'wood_plank',
  wood_log: 'wood_log',
  tribal_spear: 'spear',
  trident: 'trident',
  boomerang: 'boomerang',
  dynamite: 'explosive_dynamite',
  explosive_barrel: 'explosive_barrel',
  flip_flop: 'flip_flop',
  frying_pan: 'frying_pan',
  snowball: 'snowball',
  christmas_tree: 'christmas_tree',
  broom: 'broom',
  flower_bouquet: 'flower',
  lotus_flower: 'lotus',
  ankh_cross: 'ankh',
  war_fan: 'war_fan',
  medical_bag: 'medical_bag',
  soccer_ball: 'soccer_ball',
  ninja_katana: 'katana',
  umbrella: 'war_fan',
  wooden_geta: 'wood_plank',
  fridge: 'hammer',
  toxic_potion: 'medical_bag',
  candy_cane: 'christmas_tree',
  grenade: 'explosive_dynamite',
  ship_wheel: 'wood_log',
  cement_bag: 'brick',
  surfboard: 'trident',
  anvil: 'hammer',
  pen: 'kunai',
  sai: 'rapier',
  egg: 'snowball',
  celestial_boomerang: 'boomerang',
  plunger: 'flip_flop',
  passion_boomerang: 'boomerang',
  horseshoe: 'frying_pan',
  passion_arrow: 'spear',
  magic_lamp: 'ankh',
  bamboo: 'wood_plank',
  gas_cylinder: 'explosive_barrel',
  turtle_shell: 'brick',
  water_jug: 'trident',
  japanese_lantern: 'lotus',
  fruit_basket: 'flower',
  shadow_axe: 'scythe',
  passion_shuriken: 'kunai',
  japanese_amulet: 'ankh',
  japanese_doll: 'flower',
  corn_cob: 'flower',
  gift_box: 'christmas_tree',
  champagne_bottle: 'christmas_tree',
  coconut: 'brick',
  cutlery: 'scissors',
  tire: 'hammer',
  lipstick: 'kunai',
  royal_crown: 'ankh',
  money_briefcase: 'hammer',
  speaker_box: 'explosive_barrel',
  gift_sack: 'christmas_tree',
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private spaceSend: GainNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private noiseCache: AudioBuffer | null = null;
  public enabled = true;
  private lastPullTick = 0;

  // Procedural RPG Menu Soundtrack state
  private menuMusicWanted = false;
  private menuMusicTimer: number | null = null;
  private menuMusicGain: GainNode | null = null;
  private menuStep = 0;
  private unlockBound = false;

  private bindUnlockHandlers(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      if (!this.enabled) return;
      const ctx = this.ensureCtx();
      if (ctx && this.menuMusicWanted && !document.hidden) {
        this.startMenuMusicLoop();
      }
    };
    const onVisibility = () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.stopMenuMusicLoop(true);
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.enabled) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.menuMusicWanted) {
          this.startMenuMusicLoop();
        }
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.stopMenuMusicLoop(true);
    } else if (this.menuMusicWanted) {
      this.bindUnlockHandlers();
      this.startMenuMusicLoop();
    }
  }

  public setMenuMusicActive(active: boolean): void {
    this.menuMusicWanted = active;
    this.bindUnlockHandlers();
    if (active && this.enabled && (typeof document === 'undefined' || !document.hidden)) {
      this.startMenuMusicLoop();
    } else {
      this.stopMenuMusicLoop(false);
    }
  }

  private setupMasterGraph(ctx: AudioContext): void {
    if (this.sfxBus && this.masterCompressor) return;

    // Studio-polished mobile master chain:
    // sfxBus -> warm low-shelf body -> clarity presence -> DynamicsCompressor limiter -> destination
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.94;

    const lowWarmth = ctx.createBiquadFilter();
    lowWarmth.type = 'lowshelf';
    lowWarmth.frequency.value = 148;
    lowWarmth.gain.value = 3.1;

    const clarity = ctx.createBiquadFilter();
    clarity.type = 'peaking';
    clarity.frequency.value = 2950;
    clarity.Q.value = 0.88;
    clarity.gain.value = 2.1;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -13;
    compressor.knee.value = 16;
    compressor.ratio.value = 4.2;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.13;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.98;

    sfxBus.connect(lowWarmth).connect(clarity).connect(compressor).connect(masterGain).connect(ctx.destination);

    // Studio multi-tap early reflection ambience (ultra-low CPU, adds crisp spatial depth & shine!)
    const spaceSend = ctx.createGain();
    spaceSend.gain.value = 0.19;
    const delayA = ctx.createDelay(0.24);
    delayA.delayTime.value = 0.038;
    const delayB = ctx.createDelay(0.24);
    delayB.delayTime.value = 0.082;
    const delayC = ctx.createDelay(0.24);
    delayC.delayTime.value = 0.134;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 3100;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.62;

    spaceSend.connect(delayA);
    spaceSend.connect(delayB);
    spaceSend.connect(delayC);
    delayA.connect(damp);
    delayB.connect(damp);
    delayC.connect(damp);
    damp.connect(wetGain).connect(compressor);

    this.sfxBus = sfxBus;
    this.spaceSend = spaceSend;
    this.masterCompressor = compressor;
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupMasterGraph(this.ctx);
      }
    }
    if (this.ctx && !this.sfxBus) {
      this.setupMasterGraph(this.ctx);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseCache && this.noiseCache.sampleRate === ctx.sampleRate) {
      return this.noiseCache;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseCache = buffer;
    return buffer;
  }

  private playNoise(
    ctx: AudioContext,
    opts: {
      start?: number;
      duration: number;
      gain: number;
      filterType?: BiquadFilterType;
      freqStart: number;
      freqEnd?: number;
      q?: number;
      dest?: AudioNode;
      ambience?: boolean;
    }
  ): void {
    const t = opts.start ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'bandpass';
    filter.frequency.setValueAtTime(Math.max(40, opts.freqStart), t);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t + opts.duration);
    }
    filter.Q.value = opts.q ?? 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + Math.min(0.014, opts.duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.duration);

    const target = opts.dest ?? this.sfxBus ?? ctx.destination;
    src.connect(filter).connect(g).connect(target);
    if (opts.ambience && this.spaceSend) {
      g.connect(this.spaceSend);
    }
    src.start(t);
    src.stop(t + opts.duration + 0.02);
  }

  private playTone(
    ctx: AudioContext,
    opts: {
      start?: number;
      duration: number;
      type?: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      gain: number;
      attack?: number;
      filterFreq?: number;
      dest?: AudioNode;
      ambience?: boolean;
      jitter?: boolean;
    }
  ): void {
    const t = opts.start ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'triangle';
    // Subtle organic micro-detune on SFX so multi-shots & repeated actions sound lively and never phase-cancel
    const pitchMult =
      opts.jitter === false || opts.dest === this.menuMusicGain
        ? 1
        : 0.985 + Math.random() * 0.03;
    osc.frequency.setValueAtTime(Math.max(24, opts.freqStart * pitchMult), t);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(24, opts.freqEnd * pitchMult),
        t + opts.duration
      );
    }

    const g = ctx.createGain();
    const atk = opts.attack ?? Math.min(0.012, opts.duration * 0.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.duration);

    const target = opts.dest ?? this.sfxBus ?? ctx.destination;
    if (opts.filterFreq) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(opts.filterFreq, t);
      osc.connect(f).connect(g).connect(target);
    } else {
      osc.connect(g).connect(target);
    }
    if (opts.ambience && this.spaceSend) {
      g.connect(this.spaceSend);
    }

    osc.start(t);
    osc.stop(t + opts.duration + 0.02);
  }

  // =========================================================================
  // MENU SOUNDTRACK — Upbeat Cartoon-RPG Adventure Loop (D Major, 114 BPM)
  // =========================================================================

  private startMenuMusicLoop(): void {
    if (!this.enabled || !this.menuMusicWanted || typeof window === 'undefined') return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    if (!this.menuMusicGain) {
      this.menuMusicGain = ctx.createGain();
      this.menuMusicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.menuMusicGain.connect(this.masterCompressor ?? ctx.destination);
    }

    const now = ctx.currentTime;
    this.menuMusicGain.gain.cancelScheduledValues(now);
    this.menuMusicGain.gain.setValueAtTime(Math.max(0.0001, this.menuMusicGain.gain.value), now);
    this.menuMusicGain.gain.linearRampToValueAtTime(0.62, now + 0.55);

    if (this.menuMusicTimer !== null) return;

    // 114 BPM -> eighth note = ~263ms
    const stepMs = 263;
    const tick = () => {
      if (!this.enabled || !this.menuMusicWanted || !this.ctx || !this.menuMusicGain) {
        this.stopMenuMusicLoop(false);
        return;
      }
      if (document.hidden || this.ctx.state !== 'running') return;
      this.scheduleMenuMusicStep(this.ctx, this.menuMusicGain, this.menuStep);
      this.menuStep = (this.menuStep + 1) % 64;
    };

    tick();
    this.menuMusicTimer = window.setInterval(tick, stepMs);
  }

  private stopMenuMusicLoop(immediate: boolean): void {
    if (this.menuMusicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.menuMusicTimer);
      this.menuMusicTimer = null;
    }
    if (this.ctx && this.menuMusicGain) {
      const now = this.ctx.currentTime;
      this.menuMusicGain.gain.cancelScheduledValues(now);
      this.menuMusicGain.gain.setValueAtTime(
        Math.max(0.0001, this.menuMusicGain.gain.value),
        now
      );
      this.menuMusicGain.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.05 : 0.38));
    }
  }

  private scheduleMenuMusicStep(ctx: AudioContext, bus: GainNode, step: number): void {
    const t = ctx.currentTime + 0.02;
    // 8-bar progression (each bar = 8 eighth-note steps):
    // Bar 0: D  | Bar 1: A  | Bar 2: Bm | Bar 3: G
    // Bar 4: D  | Bar 5: G  | Bar 6: Em | Bar 7: A7
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    const bassRoots = [146.83, 110.0, 123.47, 98.0, 146.83, 98.0, 164.81, 110.0];
    const chords: number[][] = [
      [293.66, 369.99, 440.0, 587.33], // D
      [220.0, 277.18, 329.63, 440.0], // A
      [246.94, 293.66, 369.99, 493.88], // Bm
      [196.0, 246.94, 293.66, 392.0], // G
      [293.66, 369.99, 440.0, 587.33], // D
      [196.0, 246.94, 293.66, 392.0], // G
      [164.81, 196.0, 246.94, 329.63], // Em
      [220.0, 277.18, 329.63, 392.0], // A7
    ];

    const root = bassRoots[bar] ?? 146.83;
    const chord = chords[bar] ?? chords[0];

    // 1) Warm RPG Pad on bar downbeats
    if (beatInBar === 0) {
      chord.slice(0, 3).forEach((freq, idx) => {
        this.playTone(ctx, {
          start: t,
          duration: 1.95,
          type: 'sine',
          freqStart: freq,
          gain: idx === 0 ? 0.022 : 0.015,
          attack: 0.22,
          dest: bus,
        });
      });
    }

    // 2) Bouncy acoustic adventure bass on steps 0, 3, 4, 6
    if (beatInBar === 0 || beatInBar === 4) {
      this.playTone(ctx, {
        start: t,
        duration: 0.34,
        type: 'triangle',
        freqStart: beatInBar === 0 ? root : root * 1.5,
        gain: 0.055,
        attack: 0.015,
        filterFreq: 420,
        dest: bus,
      });
    } else if (beatInBar === 3 || beatInBar === 6) {
      this.playTone(ctx, {
        start: t,
        duration: 0.18,
        type: 'triangle',
        freqStart: root * 1.25,
        gain: 0.032,
        attack: 0.01,
        filterFreq: 380,
        dest: bus,
      });
    }

    // 3) Plucked lute/harp arpeggio shimmer on every eighth note
    const arpIdx = [0, 1, 2, 3, 2, 1, 2, 3][beatInBar] ?? 0;
    const arpFreq = chord[arpIdx] ?? chord[0];
    this.playTone(ctx, {
      start: t,
      duration: 0.24,
      type: 'triangle',
      freqStart: arpFreq,
      gain: beatInBar % 2 === 0 ? 0.028 : 0.018,
      attack: 0.008,
      filterFreq: 1850,
      dest: bus,
    });

    // 4) Heroic playful celesta/marimba melody (64-step 8-bar tune!)
    const melody: Array<number | null> = [
      // Bar 0 (D)
      587.33, null, 659.25, 739.99, 880.0, null, 739.99, 659.25,
      // Bar 1 (A)
      554.37, null, 659.25, null, 880.0, null, 659.25, null,
      // Bar 2 (Bm)
      739.99, null, 659.25, 587.33, 493.88, null, 587.33, 659.25,
      // Bar 3 (G)
      783.99, null, 739.99, 659.25, 587.33, null, null, null,
      // Bar 4 (D)
      587.33, 739.99, 880.0, null, 1174.66, null, 987.77, 880.0,
      // Bar 5 (G)
      783.99, null, 880.0, 987.77, 783.99, null, 739.99, null,
      // Bar 6 (Em)
      659.25, null, 783.99, 987.77, 880.0, 783.99, 739.99, 659.25,
      // Bar 7 (A7 -> turnaround)
      659.25, null, 739.99, null, 880.0, null, 554.37, null,
    ];
    const note = melody[step];
    if (note) {
      // Main marimba/celesta bell voice
      this.playTone(ctx, {
        start: t,
        duration: 0.42,
        type: 'triangle',
        freqStart: note,
        gain: 0.042,
        attack: 0.01,
        filterFreq: 2600,
        dest: bus,
      });
      // Soft octave sparkle overtone
      this.playTone(ctx, {
        start: t,
        duration: 0.22,
        type: 'sine',
        freqStart: note * 2,
        gain: 0.012,
        attack: 0.008,
        dest: bus,
      });
    }

    // 5) Gentle wooden tavern percussion (soft kick on 0/4, crisp shaker on 2/6)
    if (beatInBar === 0 || beatInBar === 4) {
      this.playTone(ctx, {
        start: t,
        duration: 0.09,
        type: 'sine',
        freqStart: 108,
        freqEnd: 46,
        gain: 0.04,
        attack: 0.004,
        dest: bus,
      });
    } else if (beatInBar === 2 || beatInBar === 6) {
      this.playNoise(ctx, {
        start: t,
        duration: 0.045,
        gain: 0.018,
        filterType: 'highpass',
        freqStart: 4200,
        q: 1.0,
        dest: bus,
      });
    }
  }

  // =========================================================================
  // UI & AIM SFX
  // =========================================================================

  public playClick(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp tactile mobile-game marimba pop + subtle glass sparkle transient
    this.playTone(ctx, {
      start: now,
      duration: 0.052,
      type: 'triangle',
      freqStart: 560,
      freqEnd: 840,
      gain: 0.075,
      attack: 0.004,
      filterFreq: 2800,
    });
    this.playTone(ctx, {
      start: now + 0.006,
      duration: 0.04,
      type: 'sine',
      freqStart: 1280,
      freqEnd: 1560,
      gain: 0.032,
      attack: 0.003,
    });
  }

  public playTabSwitch(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Silky mobile tab swipe-pop
    this.playTone(ctx, {
      start: now,
      duration: 0.068,
      type: 'sine',
      freqStart: 440,
      freqEnd: 690,
      gain: 0.062,
      attack: 0.005,
      ambience: true,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.038,
      gain: 0.022,
      filterType: 'bandpass',
      freqStart: 2200,
      freqEnd: 3400,
      q: 2.2,
    });
  }

  public playPullTick(powerRatio: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastPullTick < 80) return;
    this.lastPullTick = nowMs;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, powerRatio));
    const freq = 230 + clamped * 380;
    // Taut elastic bowstring ratchet tick + bright harmonic tension click
    this.playTone(ctx, {
      start: now,
      duration: 0.038,
      type: 'triangle',
      freqStart: freq,
      freqEnd: freq * 1.18,
      gain: 0.038 + clamped * 0.018,
      attack: 0.003,
      filterFreq: 2100 + clamped * 1200,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.022,
      gain: 0.016 + clamped * 0.014,
      filterType: 'bandpass',
      freqStart: 1400 + clamped * 1600,
      q: 3.0,
    });
  }

  // =========================================================================
  // PER-WEAPON LAUNCH SOUNDS (All 29 Weapons Distinct!)
  // =========================================================================

  public playThrow(powerRatio: number, weaponKind?: WeaponKind): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = Math.max(0.2, Math.min(1, powerRatio));
    const profile: WeaponAudioProfile = weaponKind
      ? WEAPON_AUDIO_PROFILES[weaponKind] ?? 'blade_light'
      : 'blade_light';

    switch (profile) {
      case 'blade_light': // Faca
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.16,
          filterType: 'bandpass',
          freqStart: 700 + p * 400,
          freqEnd: 2400,
          q: 2.2,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.11,
          type: 'triangle',
          freqStart: 1350,
          freqEnd: 2250,
          gain: 0.055,
        });
        break;

      case 'blade_heavy': // Espada
        this.playNoise(ctx, {
          start: now,
          duration: 0.24,
          gain: 0.19,
          filterType: 'bandpass',
          freqStart: 380 + p * 260,
          freqEnd: 1650,
          q: 1.5,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.18,
          type: 'sawtooth',
          freqStart: 520,
          freqEnd: 1080,
          gain: 0.045,
          filterFreq: 2100,
        });
        break;

      case 'katana': // Katana — razor singing draw
        this.playNoise(ctx, {
          start: now,
          duration: 0.2,
          gain: 0.15,
          filterType: 'highpass',
          freqStart: 1400,
          freqEnd: 3600,
          q: 2.0,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.22,
          type: 'sine',
          freqStart: 1680,
          freqEnd: 2640,
          gain: 0.075,
        });
        this.playTone(ctx, {
          start: now + 0.02,
          duration: 0.18,
          type: 'triangle',
          freqStart: 2520,
          freqEnd: 3180,
          gain: 0.04,
        });
        break;

      case 'rapier': // Esgrima — ultra-clean fencing flick
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.14,
          filterType: 'bandpass',
          freqStart: 1200,
          freqEnd: 3800,
          q: 3.2,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.13,
          type: 'sine',
          freqStart: 2100,
          freqEnd: 3400,
          gain: 0.06,
        });
        break;

      case 'kunai': // Kunai — rapid ninja dart zip
        this.playNoise(ctx, {
          start: now,
          duration: 0.12,
          gain: 0.16,
          filterType: 'highpass',
          freqStart: 1800,
          freqEnd: 4600,
          q: 2.4,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.09,
          type: 'triangle',
          freqStart: 2400,
          freqEnd: 1180,
          gain: 0.065,
        });
        break;

      case 'scissors': // Tesoura — double snip!
        [0, 0.065].forEach((off, idx) => {
          this.playNoise(ctx, {
            start: now + off,
            duration: 0.06,
            gain: 0.13,
            filterType: 'highpass',
            freqStart: 2600 + idx * 500,
            freqEnd: 4200,
            q: 2.8,
          });
          this.playTone(ctx, {
            start: now + off,
            duration: 0.055,
            type: 'triangle',
            freqStart: 1850 + idx * 320,
            freqEnd: 2900,
            gain: 0.055,
          });
        });
        break;

      case 'scythe': // Foice Ceifador — eerie spectral reaper sweep
        this.playNoise(ctx, {
          start: now,
          duration: 0.32,
          gain: 0.19,
          filterType: 'bandpass',
          freqStart: 260,
          freqEnd: 1480,
          q: 2.4,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.34,
          type: 'sawtooth',
          freqStart: 220,
          freqEnd: 620,
          gain: 0.055,
          filterFreq: 1100,
        });
        this.playTone(ctx, {
          start: now + 0.04,
          duration: 0.28,
          type: 'sine',
          freqStart: 1244,
          freqEnd: 932,
          gain: 0.048,
        });
        break;

      case 'axe': // Machado — heavy rotating air chop
        this.playNoise(ctx, {
          start: now,
          duration: 0.26,
          gain: 0.21,
          filterType: 'bandpass',
          freqStart: 240 + p * 220,
          freqEnd: 920,
          q: 1.4,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.16,
          type: 'triangle',
          freqStart: 195,
          freqEnd: 92,
          gain: 0.11,
        });
        break;

      case 'hammer': // Martelo — heavy iron heave
        this.playNoise(ctx, {
          start: now,
          duration: 0.24,
          gain: 0.19,
          filterType: 'lowpass',
          freqStart: 980,
          freqEnd: 320,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.17,
          type: 'sine',
          freqStart: 170,
          freqEnd: 74,
          gain: 0.14,
        });
        break;

      case 'mace': // Maça Medieval — iron spikes & chain rattle heave
        this.playNoise(ctx, {
          start: now,
          duration: 0.25,
          gain: 0.18,
          filterType: 'bandpass',
          freqStart: 320,
          freqEnd: 1250,
          q: 1.5,
        });
        [0, 0.055, 0.11].forEach((off, idx) => {
          this.playTone(ctx, {
            start: now + off,
            duration: 0.06,
            type: 'triangle',
            freqStart: 1420 + idx * 190,
            freqEnd: 1120,
            gain: 0.045,
          });
        });
        break;

      case 'brick': // Tijolo — gritty heavy throw
        this.playNoise(ctx, {
          start: now,
          duration: 0.22,
          gain: 0.2,
          filterType: 'lowpass',
          freqStart: 780,
          freqEnd: 260,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.14,
          type: 'triangle',
          freqStart: 155,
          freqEnd: 72,
          gain: 0.11,
        });
        break;

      case 'wood_plank': // Ripa de Madeira — flat board whip
        this.playNoise(ctx, {
          start: now,
          duration: 0.2,
          gain: 0.18,
          filterType: 'bandpass',
          freqStart: 420,
          freqEnd: 1320,
          q: 1.7,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.1,
          type: 'triangle',
          freqStart: 310,
          freqEnd: 175,
          gain: 0.08,
        });
        break;

      case 'wood_log': // Tronco de Madeira — massive lumber heave
        this.playNoise(ctx, {
          start: now,
          duration: 0.28,
          gain: 0.21,
          filterType: 'lowpass',
          freqStart: 620,
          freqEnd: 210,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.2,
          type: 'sine',
          freqStart: 135,
          freqEnd: 56,
          gain: 0.15,
        });
        break;

      case 'spear': // Lança da Tribo — sleek javelin whistle
        this.playNoise(ctx, {
          start: now,
          duration: 0.24,
          gain: 0.17,
          filterType: 'bandpass',
          freqStart: 620 + p * 400,
          freqEnd: 2200,
          q: 2.6,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.2,
          type: 'sine',
          freqStart: 680,
          freqEnd: 1280,
          gain: 0.05,
        });
        break;

      case 'trident': // Tridente — mythic oceanic surge + bronze ring
        this.playNoise(ctx, {
          start: now,
          duration: 0.26,
          gain: 0.17,
          filterType: 'bandpass',
          freqStart: 500,
          freqEnd: 2600,
          q: 2.2,
        });
        [587.33, 880, 1174.66].forEach((f, i) => {
          this.playTone(ctx, {
            start: now + i * 0.03,
            duration: 0.22,
            type: 'sine',
            freqStart: f,
            freqEnd: f * 1.06,
            gain: 0.055,
          });
        });
        break;

      case 'boomerang': // Bumerangue — pulsing wub-wub-wub!
        [0, 0.075, 0.15].forEach((off, i) => {
          this.playNoise(ctx, {
            start: now + off,
            duration: 0.08,
            gain: 0.14 - i * 0.02,
            filterType: 'bandpass',
            freqStart: 420 + i * 110,
            freqEnd: 980 + i * 140,
            q: 2.5,
          });
          this.playTone(ctx, {
            start: now + off,
            duration: 0.075,
            type: 'sine',
            freqStart: 270 + i * 45,
            freqEnd: 390 + i * 50,
            gain: 0.065,
          });
        });
        break;

      case 'explosive_dynamite': // Dinamite — fuse hiss + toss
        this.playNoise(ctx, {
          start: now,
          duration: 0.28,
          gain: 0.15,
          filterType: 'highpass',
          freqStart: 3200,
          freqEnd: 5200,
          q: 1.6,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.14,
          filterType: 'bandpass',
          freqStart: 360,
          freqEnd: 1100,
        });
        break;

      case 'explosive_barrel': // Barril Explosivo — heavy hollow drum heave + fuse
        this.playTone(ctx, {
          start: now,
          duration: 0.2,
          type: 'sine',
          freqStart: 150,
          freqEnd: 78,
          gain: 0.16,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.26,
          gain: 0.16,
          filterType: 'bandpass',
          freqStart: 280,
          freqEnd: 900,
        });
        break;

      case 'flip_flop': // Chinelo — snappy rubber flip
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.15,
          filterType: 'bandpass',
          freqStart: 560,
          freqEnd: 1550,
          q: 1.5,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.09,
          type: 'triangle',
          freqStart: 420,
          freqEnd: 680,
          gain: 0.07,
        });
        break;

      case 'frying_pan': // Frigideira — heavy metallic whir
        this.playNoise(ctx, {
          start: now,
          duration: 0.22,
          gain: 0.17,
          filterType: 'bandpass',
          freqStart: 340,
          freqEnd: 1150,
          q: 1.6,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.14,
          type: 'triangle',
          freqStart: 390,
          freqEnd: 510,
          gain: 0.06,
        });
        break;

      case 'snowball': // Bola de Neve — soft frosty puff toss
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.14,
          filterType: 'highpass',
          freqStart: 1900,
          freqEnd: 3400,
          q: 1.1,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.12,
          type: 'sine',
          freqStart: 1100,
          freqEnd: 1620,
          gain: 0.035,
        });
        break;

      case 'christmas_tree': // Árvore de Natal — jingle bells + pine swoosh!
        this.playNoise(ctx, {
          start: now,
          duration: 0.24,
          gain: 0.14,
          filterType: 'bandpass',
          freqStart: 520,
          freqEnd: 1600,
        });
        [1568, 2093, 2637].forEach((f, idx) => {
          this.playTone(ctx, {
            start: now + idx * 0.045,
            duration: 0.14,
            type: 'sine',
            freqStart: f,
            gain: 0.05,
          });
        });
        break;

      case 'broom': // Vassoura — sweeping straw swish
        this.playNoise(ctx, {
          start: now,
          duration: 0.26,
          gain: 0.19,
          filterType: 'bandpass',
          freqStart: 900,
          freqEnd: 2400,
          q: 1.1,
        });
        break;

      case 'flower': // Buquê de Flores — breezy floral harp flutter
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.11,
          filterType: 'highpass',
          freqStart: 1600,
          freqEnd: 3200,
        });
        [659.25, 880, 1174.66].forEach((f, i) => {
          this.playTone(ctx, {
            start: now + i * 0.032,
            duration: 0.16,
            type: 'sine',
            freqStart: f,
            gain: 0.045,
          });
        });
        break;

      case 'lotus': // Flor de Lótus — zen water-chime whoosh
        this.playNoise(ctx, {
          start: now,
          duration: 0.2,
          gain: 0.1,
          filterType: 'bandpass',
          freqStart: 950,
          freqEnd: 2200,
        });
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playTone(ctx, {
            start: now + i * 0.03,
            duration: 0.22,
            type: 'sine',
            freqStart: f,
            gain: 0.042,
          });
        });
        break;

      case 'ankh': // Cruz de Ankh — mystical Egyptian golden bell swoosh
        this.playNoise(ctx, {
          start: now,
          duration: 0.22,
          gain: 0.13,
          filterType: 'bandpass',
          freqStart: 700,
          freqEnd: 2500,
          q: 2.0,
        });
        [587.33, 622.25, 880, 1174.66].forEach((f, i) => {
          this.playTone(ctx, {
            start: now + i * 0.032,
            duration: 0.24,
            type: 'triangle',
            freqStart: f,
            gain: 0.045,
          });
        });
        break;

      case 'war_fan': // Leque — crisp bamboo-silk fan snap & wind slice
        this.playNoise(ctx, {
          start: now,
          duration: 0.07,
          gain: 0.18,
          filterType: 'highpass',
          freqStart: 2200,
          freqEnd: 4000,
        });
        this.playNoise(ctx, {
          start: now + 0.05,
          duration: 0.19,
          gain: 0.15,
          filterType: 'bandpass',
          freqStart: 780,
          freqEnd: 2300,
          q: 1.8,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.12,
          type: 'sine',
          freqStart: 980,
          freqEnd: 1580,
          gain: 0.045,
        });
        break;

      case 'medical_bag': // Bolsa Médica — fabric zip + leather heave
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.15,
          filterType: 'bandpass',
          freqStart: 1200,
          freqEnd: 3100,
          q: 2.2,
        });
        this.playTone(ctx, {
          start: now + 0.04,
          duration: 0.1,
          type: 'sine',
          freqStart: 240,
          freqEnd: 140,
          gain: 0.08,
        });
        break;

      case 'soccer_ball': // Bola de Futebol — punchy leather kick!
        this.playTone(ctx, {
          start: now,
          duration: 0.13,
          type: 'sine',
          freqStart: 185,
          freqEnd: 62,
          gain: 0.22,
          attack: 0.004,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.09,
          gain: 0.14,
          filterType: 'bandpass',
          freqStart: 620,
          freqEnd: 1300,
          q: 1.3,
        });
        break;
    }
  }

  // =========================================================================
  // PER-WEAPON IMPACT SOUNDS (Body & Ground!)
  // =========================================================================

  public playBodyHit(weaponKind?: WeaponKind): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.playWeaponImpactInternal(ctx, weaponKind, 'body');
  }

  public playGroundHit(weaponKind?: WeaponKind): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.playWeaponImpactInternal(ctx, weaponKind, 'ground');
  }

  private playWeaponImpactInternal(
    ctx: AudioContext,
    weaponKind: WeaponKind | undefined,
    surface: 'body' | 'ground'
  ): void {
    const now = ctx.currentTime;
    const isBody = surface === 'body';
    const vol = isBody ? 1.0 : 0.72;
    const profile: WeaponAudioProfile = weaponKind
      ? WEAPON_AUDIO_PROFILES[weaponKind] ?? 'blade_light'
      : 'blade_light';

    // Punchy organic impact thump + crisp tactile transient snap
    this.playTone(ctx, {
      start: now,
      duration: isBody ? 0.16 : 0.11,
      type: 'sine',
      freqStart: isBody ? 190 : 124,
      freqEnd: 42,
      gain: (isBody ? 0.21 : 0.14) * vol,
      attack: 0.003,
      ambience: true,
    });
    this.playNoise(ctx, {
      start: now,
      duration: isBody ? 0.042 : 0.032,
      gain: (isBody ? 0.12 : 0.08) * vol,
      filterType: 'bandpass',
      freqStart: isBody ? 2800 : 1500,
      freqEnd: 950,
      q: 1.6,
      ambience: isBody,
    });

    switch (profile) {
      case 'blade_light': // Faca — crisp stab/slice
        this.playNoise(ctx, {
          start: now,
          duration: 0.1,
          gain: 0.17 * vol,
          filterType: 'bandpass',
          freqStart: 1900,
          freqEnd: 780,
          q: 1.8,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.11,
          type: 'triangle',
          freqStart: 1280,
          freqEnd: 540,
          gain: 0.075 * vol,
        });
        break;

      case 'blade_heavy': // Espada — resonant steel slash
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.19 * vol,
          filterType: 'bandpass',
          freqStart: 1500,
          freqEnd: 480,
        });
        [980, 1470].forEach((f) =>
          this.playTone(ctx, {
            start: now,
            duration: 0.2,
            type: 'triangle',
            freqStart: f,
            freqEnd: f * 0.92,
            gain: 0.065 * vol,
          })
        );
        break;

      case 'katana': // Katana — surgical clean slash + steel ring
        this.playNoise(ctx, {
          start: now,
          duration: 0.11,
          gain: 0.18 * vol,
          filterType: 'highpass',
          freqStart: 2400,
          freqEnd: 1100,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.28,
          type: 'sine',
          freqStart: 2150,
          freqEnd: 1920,
          gain: 0.08 * vol,
        });
        break;

      case 'rapier': // Esgrima — sharp foil pierce & ting
        this.playTone(ctx, {
          start: now,
          duration: 0.22,
          type: 'sine',
          freqStart: 2680,
          freqEnd: 2420,
          gain: 0.085 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.07,
          gain: 0.14 * vol,
          filterType: 'highpass',
          freqStart: 3000,
        });
        break;

      case 'kunai': // Kunai — piercing steel thwip + metallic ping
        this.playNoise(ctx, {
          start: now,
          duration: 0.08,
          gain: 0.16 * vol,
          filterType: 'highpass',
          freqStart: 2600,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.16,
          type: 'triangle',
          freqStart: 1980,
          freqEnd: 1620,
          gain: 0.085 * vol,
        });
        break;

      case 'scissors': // Tesoura — sharp snip-clang
        this.playNoise(ctx, {
          start: now,
          duration: 0.08,
          gain: 0.16 * vol,
          filterType: 'highpass',
          freqStart: 3100,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.14,
          type: 'triangle',
          freqStart: 2240,
          freqEnd: 1780,
          gain: 0.075 * vol,
        });
        break;

      case 'scythe': // Foice Ceifador — dark spectral cleave & chilling gong!
        this.playNoise(ctx, {
          start: now,
          duration: 0.22,
          gain: 0.22 * vol,
          filterType: 'bandpass',
          freqStart: 1450,
          freqEnd: 320,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.34,
          type: 'sawtooth',
          freqStart: 311.13,
          freqEnd: 146.83,
          gain: 0.085 * vol,
          filterFreq: 950,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.38,
          type: 'sine',
          freqStart: 1244.5,
          freqEnd: 1174.66,
          gain: 0.065 * vol,
        });
        break;

      case 'axe': // Machado — meaty iron chop
        this.playNoise(ctx, {
          start: now,
          duration: 0.15,
          gain: 0.22 * vol,
          filterType: 'bandpass',
          freqStart: 780,
          freqEnd: 240,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.16,
          type: 'sawtooth',
          freqStart: 260,
          freqEnd: 74,
          gain: 0.12 * vol,
          filterFreq: 850,
        });
        break;

      case 'hammer': // Martelo — heavy metallic anvil slam
        this.playTone(ctx, {
          start: now,
          duration: 0.2,
          type: 'triangle',
          freqStart: 240,
          freqEnd: 58,
          gain: 0.22 * vol,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.24,
          type: 'sine',
          freqStart: 820,
          freqEnd: 760,
          gain: 0.095 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.18 * vol,
          filterType: 'lowpass',
          freqStart: 1200,
          freqEnd: 280,
        });
        break;

      case 'mace': // Maça Medieval — brutal spiked crunch + iron clang
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.22 * vol,
          filterType: 'bandpass',
          freqStart: 1100,
          freqEnd: 280,
        });
        [520, 890, 1340].forEach((f, idx) =>
          this.playTone(ctx, {
            start: now + idx * 0.012,
            duration: 0.22,
            type: 'triangle',
            freqStart: f,
            freqEnd: f * 0.85,
            gain: 0.075 * vol,
          })
        );
        break;

      case 'brick': // Tijolo — crunchy stone masonry crack
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.24 * vol,
          filterType: 'bandpass',
          freqStart: 1050,
          freqEnd: 320,
          q: 0.9,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.12,
          type: 'triangle',
          freqStart: 290,
          freqEnd: 88,
          gain: 0.15 * vol,
        });
        break;

      case 'wood_plank': // Ripa de Madeira — crisp wooden CLACK!
        this.playTone(ctx, {
          start: now,
          duration: 0.11,
          type: 'triangle',
          freqStart: 460,
          freqEnd: 195,
          gain: 0.18 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.09,
          gain: 0.2 * vol,
          filterType: 'bandpass',
          freqStart: 1350,
          freqEnd: 520,
          q: 1.8,
        });
        break;

      case 'wood_log': // Tronco de Madeira — deep hollow lumber THUD!
        this.playTone(ctx, {
          start: now,
          duration: 0.22,
          type: 'triangle',
          freqStart: 165,
          freqEnd: 52,
          gain: 0.24 * vol,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.14,
          type: 'sine',
          freqStart: 295,
          freqEnd: 155,
          gain: 0.11 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.15,
          gain: 0.17 * vol,
          filterType: 'lowpass',
          freqStart: 850,
          freqEnd: 220,
        });
        break;

      case 'spear': // Lança da Tribo — taut wooden shaft thud + pierce
        this.playTone(ctx, {
          start: now,
          duration: 0.14,
          type: 'triangle',
          freqStart: 320,
          freqEnd: 115,
          gain: 0.15 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.1,
          gain: 0.17 * vol,
          filterType: 'bandpass',
          freqStart: 1700,
          freqEnd: 620,
        });
        break;

      case 'trident': // Tridente — mythic aquatic thunder + bronze bell!
        this.playNoise(ctx, {
          start: now,
          duration: 0.2,
          gain: 0.19 * vol,
          filterType: 'bandpass',
          freqStart: 2200,
          freqEnd: 540,
        });
        [587.33, 880, 1480].forEach((f) =>
          this.playTone(ctx, {
            start: now,
            duration: 0.34,
            type: 'sine',
            freqStart: f,
            freqEnd: f * 0.98,
            gain: 0.075 * vol,
          })
        );
        break;

      case 'boomerang': // Bumerangue — hollow hardwood knock!
        this.playTone(ctx, {
          start: now,
          duration: 0.12,
          type: 'sine',
          freqStart: 540,
          freqEnd: 260,
          gain: 0.17 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.08,
          gain: 0.14 * vol,
          filterType: 'bandpass',
          freqStart: 1100,
          freqEnd: 460,
        });
        break;

      case 'explosive_dynamite': // Dinamite — punchy detonation!
      case 'explosive_barrel': // Barril Explosivo — giant boom!
        this.playTone(ctx, {
          start: now,
          duration: profile === 'explosive_barrel' ? 0.38 : 0.3,
          type: 'sine',
          freqStart: profile === 'explosive_barrel' ? 145 : 175,
          freqEnd: 34,
          gain: (profile === 'explosive_barrel' ? 0.3 : 0.25) * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: profile === 'explosive_barrel' ? 0.36 : 0.28,
          gain: 0.26 * vol,
          filterType: 'lowpass',
          freqStart: 1650,
          freqEnd: 180,
        });
        break;

      case 'flip_flop': // Chinelo — iconic comedic rubber SLAP!
        this.playNoise(ctx, {
          start: now,
          duration: 0.085,
          gain: 0.26 * vol,
          filterType: 'bandpass',
          freqStart: 1650,
          freqEnd: 680,
          q: 1.2,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.08,
          type: 'triangle',
          freqStart: 480,
          freqEnd: 165,
          gain: 0.15 * vol,
        });
        break;

      case 'frying_pan': // Frigideira — iconic metallic cast-iron CLANG!
        [485, 762, 1185, 1690].forEach((f, idx) => {
          this.playTone(ctx, {
            start: now,
            duration: 0.38 - idx * 0.04,
            type: idx === 0 ? 'triangle' : 'sine',
            freqStart: f,
            freqEnd: f * 0.985,
            gain: (0.13 - idx * 0.022) * vol,
            attack: 0.003,
          });
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.09,
          gain: 0.17 * vol,
          filterType: 'highpass',
          freqStart: 2200,
        });
        break;

      case 'snowball': // Bola de Neve — crisp frosty splat + ice crunch!
        this.playNoise(ctx, {
          start: now,
          duration: 0.16,
          gain: 0.21 * vol,
          filterType: 'highpass',
          freqStart: 2200,
          freqEnd: 900,
        });
        [1568, 2093].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + i * 0.02,
            duration: 0.12,
            type: 'sine',
            freqStart: f,
            freqEnd: f * 0.85,
            gain: 0.055 * vol,
          })
        );
        break;

      case 'christmas_tree': // Árvore de Natal — pine crash + festive ornament chimes!
        this.playNoise(ctx, {
          start: now,
          duration: 0.18,
          gain: 0.18 * vol,
          filterType: 'bandpass',
          freqStart: 1200,
          freqEnd: 380,
        });
        [1318.5, 1568, 2093, 2637].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + i * 0.025,
            duration: 0.22,
            type: 'sine',
            freqStart: f,
            gain: 0.055 * vol,
          })
        );
        break;

      case 'broom': // Vassoura — wooden whack + bristle dust puff
        this.playTone(ctx, {
          start: now,
          duration: 0.1,
          type: 'triangle',
          freqStart: 390,
          freqEnd: 160,
          gain: 0.15 * vol,
        });
        this.playNoise(ctx, {
          start: now,
          duration: 0.17,
          gain: 0.18 * vol,
          filterType: 'bandpass',
          freqStart: 1600,
          freqEnd: 700,
        });
        break;

      case 'flower': // Buquê de Flores — soft petal poof + harp chime
        this.playNoise(ctx, {
          start: now,
          duration: 0.14,
          gain: 0.13 * vol,
          filterType: 'highpass',
          freqStart: 1800,
        });
        [783.99, 987.77, 1318.5].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + i * 0.028,
            duration: 0.22,
            type: 'sine',
            freqStart: f,
            gain: 0.06 * vol,
          })
        );
        break;

      case 'lotus': // Flor de Lótus — tranquil zen harmonic bloom
        [523.25, 783.99, 1046.5, 1568].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + i * 0.025,
            duration: 0.34,
            type: 'sine',
            freqStart: f,
            gain: 0.062 * vol,
          })
        );
        break;

      case 'ankh': // Cruz de Ankh — resonant golden temple bell
        [587.33, 880, 1174.66, 1760].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + i * 0.018,
            duration: 0.38,
            type: i === 0 ? 'triangle' : 'sine',
            freqStart: f,
            gain: (0.085 - i * 0.012) * vol,
          })
        );
        break;

      case 'war_fan': // Leque — crisp wind-blade snap + chime
        this.playNoise(ctx, {
          start: now,
          duration: 0.11,
          gain: 0.19 * vol,
          filterType: 'bandpass',
          freqStart: 2200,
          freqEnd: 920,
        });
        this.playTone(ctx, {
          start: now,
          duration: 0.18,
          type: 'sine',
          freqStart: 1480,
          freqEnd: 1180,
          gain: 0.07 * vol,
        });
        break;

      case 'medical_bag': // Bolsa Médica — leather thump + soft glass vial clink
        this.playTone(ctx, {
          start: now,
          duration: 0.13,
          type: 'triangle',
          freqStart: 220,
          freqEnd: 82,
          gain: 0.17 * vol,
        });
        [1760, 2217].forEach((f, i) =>
          this.playTone(ctx, {
            start: now + 0.025 + i * 0.03,
            duration: 0.11,
            type: 'sine',
            freqStart: f,
            gain: 0.048 * vol,
          })
        );
        break;

      case 'soccer_ball': // Bola de Futebol — bouncy hollow leather BOING!
        this.playTone(ctx, {
          start: now,
          duration: 0.16,
          type: 'sine',
          freqStart: 135,
          freqEnd: 245,
          gain: 0.2 * vol,
          attack: 0.004,
        });
        this.playTone(ctx, {
          start: now + 0.06,
          duration: 0.14,
          type: 'sine',
          freqStart: 245,
          freqEnd: 110,
          gain: 0.12 * vol,
        });
        break;
    }
  }

  // =========================================================================
  // ULTRA-SATISFYING HEADSHOT SOUND
  // =========================================================================

  public playHeadshot(weaponKind?: WeaponKind): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1) Crisp tactile impact crunch transient (0ms)
    this.playNoise(ctx, {
      start: now,
      duration: 0.075,
      gain: 0.24,
      filterType: 'bandpass',
      freqStart: 2400,
      freqEnd: 820,
      q: 1.5,
    });

    // 2) Deep punchy sub-bass drop for visceral weight
    this.playTone(ctx, {
      start: now,
      duration: 0.24,
      type: 'sine',
      freqStart: 210,
      freqEnd: 44,
      gain: 0.3,
      attack: 0.003,
    });

    // 3) Signature juicy precision headshot "DING!" harmonic triad with studio air
    const bellNotes = [
      { f: 1046.5, delay: 0.008, dur: 0.48, g: 0.15, type: 'triangle' as OscillatorType }, // C6
      { f: 1567.98, delay: 0.034, dur: 0.46, g: 0.14, type: 'sine' as OscillatorType }, // G6
      { f: 2093.0, delay: 0.062, dur: 0.52, g: 0.12, type: 'sine' as OscillatorType }, // C7 sparkle
    ];
    bellNotes.forEach((n) => {
      this.playTone(ctx, {
        start: now + n.delay,
        duration: n.dur,
        type: n.type,
        freqStart: n.f,
        freqEnd: n.f * 1.014,
        gain: n.g,
        attack: 0.003,
        ambience: true,
      });
    });

    // 4) High crystalline confirm glint + octave shimmer
    this.playTone(ctx, {
      start: now + 0.018,
      duration: 0.22,
      type: 'sine',
      freqStart: 3135.96,
      freqEnd: 3520,
      gain: 0.068,
      attack: 0.003,
      ambience: true,
    });

    // 5) Subtle weapon flavor echo on top
    if (weaponKind) {
      const profile = WEAPON_AUDIO_PROFILES[weaponKind];
      if (profile === 'frying_pan') {
        this.playTone(ctx, {
          start: now,
          duration: 0.36,
          type: 'triangle',
          freqStart: 610,
          freqEnd: 595,
          gain: 0.12,
        });
      } else if (profile === 'explosive_dynamite' || profile === 'explosive_barrel') {
        this.playNoise(ctx, {
          start: now + 0.02,
          duration: 0.24,
          gain: 0.18,
          filterType: 'lowpass',
          freqStart: 1300,
          freqEnd: 180,
        });
      } else if (profile === 'flip_flop') {
        this.playNoise(ctx, {
          start: now,
          duration: 0.07,
          gain: 0.2,
          filterType: 'bandpass',
          freqStart: 1800,
          freqEnd: 700,
        });
      }
    }
  }

  public playSpecial(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 987.77].forEach((f, idx) => {
      this.playTone(ctx, {
        start: now + idx * 0.035,
        duration: 0.16,
        type: 'triangle',
        freqStart: f,
        gain: 0.09,
      });
    });
  }

  public playAppleHit(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 880, 1174.66].forEach((n, i) => {
      this.playTone(ctx, {
        start: now + i * 0.045,
        duration: 0.16,
        type: 'sine',
        freqStart: n,
        gain: 0.12,
      });
    });
  }

  // =========================================================================
  // VICTORY & DEFEAT FANFARES
  // =========================================================================

  public playVictory(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Heroic RPG fanfare melody (D Major triumphant cadence!)
    const melody = [
      { f: 587.33, t: 0.0, d: 0.13, g: 0.13 }, // D5
      { f: 587.33, t: 0.11, d: 0.12, g: 0.12 }, // D5
      { f: 739.99, t: 0.22, d: 0.14, g: 0.14 }, // F#5
      { f: 880.0, t: 0.35, d: 0.16, g: 0.15 }, // A5
      { f: 1174.66, t: 0.5, d: 0.72, g: 0.17 }, // D6 (grand peak!)
    ];
    melody.forEach((n) => {
      this.playTone(ctx, {
        start: now + n.t,
        duration: n.d,
        type: 'triangle',
        freqStart: n.f,
        gain: n.g,
        attack: 0.012,
      });
      this.playTone(ctx, {
        start: now + n.t,
        duration: n.d * 0.9,
        type: 'sawtooth',
        freqStart: n.f * 0.5,
        gain: n.g * 0.26,
        attack: 0.018,
        filterFreq: 1650,
      });
    });

    // Warm triumphant final chord swell + sparkle chime
    [293.66, 369.99, 440.0, 587.33].forEach((f) => {
      this.playTone(ctx, {
        start: now + 0.5,
        duration: 0.82,
        type: 'sine',
        freqStart: f,
        gain: 0.06,
        attack: 0.03,
      });
    });
    [1479.98, 1760.0, 2349.32].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + 0.58 + i * 0.065,
        duration: 0.42,
        type: 'sine',
        freqStart: f,
        gain: 0.055,
      });
    });
  }

  public playDefeat(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Cinematic warm minor brass/horn descent + solemn low resolve
    const melody = [
      { f: 392.0, t: 0.0, d: 0.24, g: 0.1 }, // G4
      { f: 349.23, t: 0.21, d: 0.24, g: 0.1 }, // F4
      { f: 311.13, t: 0.42, d: 0.28, g: 0.1 }, // Eb4
      { f: 261.63, t: 0.66, d: 0.72, g: 0.12 }, // C4 (sad resolve)
    ];
    melody.forEach((n) => {
      this.playTone(ctx, {
        start: now + n.t,
        duration: n.d,
        type: 'sawtooth',
        freqStart: n.f,
        freqEnd: n.f * 0.985,
        gain: n.g * 0.55,
        attack: 0.025,
        filterFreq: 860,
      });
      this.playTone(ctx, {
        start: now + n.t,
        duration: n.d,
        type: 'triangle',
        freqStart: n.f,
        gain: n.g * 0.65,
        attack: 0.02,
      });
    });

    // Low solemn timpani / cello bass note on final resolve
    this.playTone(ctx, {
      start: now + 0.66,
      duration: 0.76,
      type: 'sine',
      freqStart: 130.81,
      freqEnd: 124.0,
      gain: 0.14,
      attack: 0.03,
    });
    this.playTone(ctx, {
      start: now + 0.66,
      duration: 0.7,
      type: 'sine',
      freqStart: 155.56, // Eb3 minor color
      gain: 0.055,
      attack: 0.04,
    });
  }

  public playCoin(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.11,
      type: 'sine',
      freqStart: 1046.5,
      gain: 0.11,
    });
    this.playTone(ctx, {
      start: now + 0.06,
      duration: 0.22,
      type: 'sine',
      freqStart: 1318.5,
      gain: 0.11,
    });
  }

  // =========================================================================
  // ENHANCED DEATH EFFECT SFX
  // =========================================================================

  public playLightning(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playNoise(ctx, {
      start: now,
      duration: 0.32,
      gain: 0.24,
      filterType: 'bandpass',
      freqStart: 3200,
      freqEnd: 420,
      q: 1.0,
    });
    this.playTone(ctx, {
      start: now,
      duration: 0.34,
      type: 'sawtooth',
      freqStart: 1350,
      freqEnd: 78,
      gain: 0.14,
      filterFreq: 2200,
    });
    this.playTone(ctx, {
      start: now + 0.04,
      duration: 0.38,
      type: 'sine',
      freqStart: 120,
      freqEnd: 38,
      gain: 0.22,
    });
  }

  public playExplosion(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.48,
      type: 'sine',
      freqStart: 165,
      freqEnd: 30,
      gain: 0.3,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.46,
      gain: 0.28,
      filterType: 'lowpass',
      freqStart: 1850,
      freqEnd: 140,
    });
  }

  public playKoStars(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Cinematic sub-bass impact drop
    this.playTone(ctx, {
      start: now,
      duration: 0.36,
      type: 'sine',
      freqStart: 190,
      freqEnd: 42,
      gain: 0.28,
      ambience: true,
    });
    // Crisp metallic punch snap
    this.playNoise(ctx, {
      start: now,
      duration: 0.14,
      gain: 0.22,
      filterType: 'bandpass',
      freqStart: 2200,
      freqEnd: 520,
      q: 1.2,
    });
    // Heroic golden starlight chime arpeggio
    [659.25, 880, 1174.66, 1567.98, 2093].forEach((freq, idx) => {
      this.playTone(ctx, {
        start: now + 0.045 + idx * 0.052,
        duration: 0.28,
        type: idx % 2 === 0 ? 'triangle' : 'sine',
        freqStart: freq,
        freqEnd: freq * 1.015,
        gain: 0.11 - idx * 0.012,
        ambience: true,
      });
    });
  }

  public playCartoonPoof(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Stage 1: Elastic rubber-hose swell ("bwooop!")
    this.playTone(ctx, {
      start: now,
      duration: 0.19,
      type: 'sine',
      freqStart: 190,
      freqEnd: 560,
      gain: 0.2,
    });
    // Stage 2: Plush comic POP + billowing cloud puff
    this.playTone(ctx, {
      start: now + 0.18,
      duration: 0.14,
      type: 'triangle',
      freqStart: 420,
      freqEnd: 78,
      gain: 0.25,
    });
    this.playNoise(ctx, {
      start: now + 0.18,
      duration: 0.34,
      gain: 0.22,
      filterType: 'bandpass',
      freqStart: 1250,
      freqEnd: 280,
      q: 0.9,
      ambience: true,
    });
    // Stage 3: Cheeky rising smoke-ring whistle
    this.playTone(ctx, {
      start: now + 0.36,
      duration: 0.26,
      type: 'sine',
      freqStart: 620,
      freqEnd: 1180,
      gain: 0.085,
      ambience: true,
    });
  }

  public playSkyLaunch(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.72,
      type: 'triangle',
      freqStart: 260,
      freqEnd: 1750,
      gain: 0.14,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.65,
      gain: 0.14,
      filterType: 'bandpass',
      freqStart: 600,
      freqEnd: 2800,
      q: 1.6,
    });
  }

  public playConfettiPop(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playNoise(ctx, {
      start: now,
      duration: 0.11,
      gain: 0.2,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 520,
    });
    [523.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      this.playTone(ctx, {
        start: now + 0.04 + i * 0.036,
        duration: 0.22,
        type: 'triangle',
        freqStart: freq,
        gain: 0.095,
      });
    });
  }

  public playGhostSoul(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.26);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.72);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.78);

    // Shimmering ethereal choir overtone
    [1046.5, 1318.5].forEach((f, i) =>
      this.playTone(ctx, {
        start: now + 0.12 + i * 0.08,
        duration: 0.52,
        type: 'sine',
        freqStart: f,
        freqEnd: f * 1.12,
        gain: 0.045,
        attack: 0.06,
      })
    );
  }

  public playIceShatter(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp sub-snap + bright crystalline glass burst + cascading ice chimes
    this.playTone(ctx, {
      start: now,
      duration: 0.1,
      type: 'sine',
      freqStart: 220,
      freqEnd: 68,
      gain: 0.14,
      attack: 0.003,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.22,
      gain: 0.2,
      filterType: 'highpass',
      freqStart: 3200,
      freqEnd: 1500,
      ambience: true,
    });
    [1318.5, 1760, 2093, 2637, 3136, 1568].forEach((freq, i) => {
      this.playTone(ctx, {
        start: now + i * 0.024,
        duration: 0.26,
        type: i % 2 === 0 ? 'triangle' : 'sine',
        freqStart: freq,
        freqEnd: freq * 0.86,
        gain: 0.082,
        ambience: true,
      });
    });
  }

  public playVortexPortal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.64,
      type: 'sawtooth',
      freqStart: 680,
      freqEnd: 92,
      gain: 0.11,
      filterFreq: 1400,
    });
    this.playTone(ctx, {
      start: now,
      duration: 0.68,
      type: 'sine',
      freqStart: 240,
      freqEnd: 740,
      gain: 0.09,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.58,
      gain: 0.12,
      filterType: 'bandpass',
      freqStart: 1600,
      freqEnd: 320,
      q: 2.6,
    });
  }

  public playVipUnlock(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      this.playTone(ctx, {
        start: now + i * 0.065,
        duration: 0.28,
        type: 'triangle',
        freqStart: freq,
        gain: 0.12,
      });
    });
  }

  public playKillCamWhoosh(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.34);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.34);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);

    this.playTone(ctx, {
      start: now + 0.08,
      duration: 0.16,
      type: 'sine',
      freqStart: 987.77,
      gain: 0.06,
    });
  }

  public playKillCamImpact(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.48,
      type: 'sine',
      freqStart: 145,
      freqEnd: 36,
      gain: 0.24,
    });
  }

  // =========================================================================
  // NEW DEATH EFFECTS SFX (Lápide, Presente, Peixe, Derreteu, Galinha)
  // =========================================================================

  public playTombstone(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Heavy granite slam + eerie church bell toll
    this.playTone(ctx, {
      start: now,
      duration: 0.28,
      type: 'sine',
      freqStart: 155,
      freqEnd: 38,
      gain: 0.3,
      attack: 0.004,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.22,
      gain: 0.24,
      filterType: 'lowpass',
      freqStart: 1100,
      freqEnd: 210,
    });
    [293.66, 440, 587.33].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + 0.06 + i * 0.03,
        duration: 0.65,
        type: 'triangle',
        freqStart: f,
        freqEnd: f * 0.99,
        gain: 0.07 - i * 0.015,
      });
    });
  }

  public playChristmasGift(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Festive twinkling sleigh bells + ribbon wrap pop!
    this.playNoise(ctx, {
      start: now,
      duration: 0.14,
      gain: 0.14,
      filterType: 'bandpass',
      freqStart: 1800,
      freqEnd: 3600,
    });
    [659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
      this.playTone(ctx, {
        start: now + i * 0.055,
        duration: 0.28,
        type: 'sine',
        freqStart: freq,
        gain: 0.085,
      });
    });
  }

  public playFishSwallow(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Big water splash + cartoonish gulp-CHOMP + bubble bloop!
    this.playNoise(ctx, {
      start: now,
      duration: 0.28,
      gain: 0.22,
      filterType: 'bandpass',
      freqStart: 620,
      freqEnd: 2400,
      q: 1.0,
    });
    this.playTone(ctx, {
      start: now + 0.16,
      duration: 0.18,
      type: 'triangle',
      freqStart: 360,
      freqEnd: 95,
      gain: 0.22,
    });
    [280, 420, 620].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + 0.34 + i * 0.07,
        duration: 0.11,
        type: 'sine',
        freqStart: f,
        freqEnd: f * 1.48,
        gain: 0.09,
      });
    });
  }

  public playMelted(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Descending gooey cartoon melt slide + bubbling sizzle
    this.playTone(ctx, {
      start: now,
      duration: 0.68,
      type: 'sawtooth',
      freqStart: 540,
      freqEnd: 112,
      gain: 0.11,
      filterFreq: 950,
    });
    this.playNoise(ctx, {
      start: now + 0.08,
      duration: 0.56,
      gain: 0.13,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 520,
      q: 2.2,
    });
    [320, 460, 390, 520].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + 0.22 + i * 0.11,
        duration: 0.09,
        type: 'sine',
        freqStart: f,
        freqEnd: f * 1.42,
        gain: 0.075,
      });
    });
  }

  public playChickenFeathers(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Comical chicken squawk "BOK-BOK-BOK!" + fluttering feather poof
    const squawks = [
      { t: 0, f1: 720, f2: 1180, d: 0.1 },
      { t: 0.12, f1: 860, f2: 520, d: 0.14 },
      { t: 0.27, f1: 980, f2: 460, d: 0.2 },
    ];
    squawks.forEach((s) => {
      this.playTone(ctx, {
        start: now + s.t,
        duration: s.d,
        type: 'sawtooth',
        freqStart: s.f1,
        freqEnd: s.f2,
        gain: 0.12,
        filterFreq: 1850,
      });
    });
    this.playNoise(ctx, {
      start: now + 0.06,
      duration: 0.26,
      gain: 0.16,
      filterType: 'highpass',
      freqStart: 1900,
      freqEnd: 900,
    });
  }

  // =========================================================================
  // BATTLE POWERS & TURN TIMER SFX
  // =========================================================================

  public playPowerToggle(active: boolean): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: 0.11,
      type: 'triangle',
      freqStart: active ? 520 : 420,
      freqEnd: active ? 880 : 280,
      gain: 0.1,
    });
    if (active) {
      this.playTone(ctx, {
        start: now + 0.05,
        duration: 0.12,
        type: 'sine',
        freqStart: 1046.5,
        gain: 0.06,
      });
    }
  }

  public playFreezeCast(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playNoise(ctx, {
      start: now,
      duration: 0.26,
      gain: 0.15,
      filterType: 'highpass',
      freqStart: 2800,
      freqEnd: 4800,
      ambience: true,
    });
    [1318.5, 1760, 2349.3, 3136].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.03,
        duration: 0.24,
        type: 'sine',
        freqStart: f,
        freqEnd: f * 1.07,
        gain: 0.072,
        ambience: true,
      });
    });
  }

  public playFreezeHit(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Frost-lock punch + shimmering glacial crystal lock-in
    this.playTone(ctx, {
      start: now,
      duration: 0.18,
      type: 'sine',
      freqStart: 185,
      freqEnd: 58,
      gain: 0.16,
      attack: 0.004,
      ambience: true,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.28,
      gain: 0.21,
      filterType: 'highpass',
      freqStart: 2600,
      freqEnd: 1200,
      ambience: true,
    });
    [2093, 1568, 2637, 1318.5, 3136].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.024,
        duration: 0.34,
        type: i % 2 === 0 ? 'triangle' : 'sine',
        freqStart: f,
        freqEnd: f * 0.95,
        gain: 0.088,
        ambience: true,
      });
    });
  }

  public playPaperPlane(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp paper fold snap + airy gliding whistle
    this.playNoise(ctx, {
      start: now,
      duration: 0.26,
      gain: 0.15,
      filterType: 'bandpass',
      freqStart: 1200,
      freqEnd: 2900,
      q: 2.0,
    });
    this.playTone(ctx, {
      start: now + 0.02,
      duration: 0.24,
      type: 'sine',
      freqStart: 620,
      freqEnd: 1120,
      gain: 0.07,
    });
  }

  public playPaperPlaneLand(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Breezy teleport whoosh-pop!
    this.playNoise(ctx, {
      start: now,
      duration: 0.18,
      gain: 0.15,
      filterType: 'bandpass',
      freqStart: 2200,
      freqEnd: 850,
    });
    [523.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.038,
        duration: 0.18,
        type: 'sine',
        freqStart: f,
        gain: 0.085,
      });
    });
  }

  public playDoubleShot(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.055,
        duration: 0.12,
        type: 'triangle',
        freqStart: f,
        freqEnd: f * 1.18,
        gain: 0.08,
      });
    });
  }

  public playTripleShot(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Energetic 3-shot burst fanfare + crisp air whip
    this.playNoise(ctx, {
      start: now,
      duration: 0.16,
      gain: 0.09,
      filterType: 'bandpass',
      freqStart: 1200,
      freqEnd: 3400,
      q: 1.8,
      ambience: true,
    });
    [523.25, 659.25, 880, 1046.5].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.038,
        duration: 0.15,
        type: i === 3 ? 'sine' : 'triangle',
        freqStart: f,
        freqEnd: f * 1.18,
        gain: i === 3 ? 0.065 : 0.085,
        ambience: true,
      });
    });
  }

  public playShieldCast(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Resonant crystalline dome expansion
    this.playNoise(ctx, {
      start: now,
      duration: 0.24,
      gain: 0.075,
      filterType: 'bandpass',
      freqStart: 900,
      freqEnd: 2800,
      q: 2.6,
      ambience: true,
    });
    [392, 587.33, 783.99, 1174.66].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.044,
        duration: 0.26,
        type: i < 2 ? 'triangle' : 'sine',
        freqStart: f,
        freqEnd: f * 1.05,
        gain: i === 3 ? 0.055 : 0.088,
        attack: 0.012,
        ambience: true,
      });
    });
  }

  public playShieldHit(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Elastic energy deflection ring + crystalline ping
    this.playTone(ctx, {
      start: now,
      duration: 0.18,
      type: 'triangle',
      freqStart: 960,
      freqEnd: 420,
      gain: 0.115,
      attack: 0.003,
      ambience: true,
    });
    this.playTone(ctx, {
      start: now + 0.012,
      duration: 0.16,
      type: 'sine',
      freqStart: 1580,
      freqEnd: 1180,
      gain: 0.06,
      attack: 0.004,
      ambience: true,
    });
  }

  public playShieldBreak(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp glass-energy shatter burst
    this.playNoise(ctx, {
      start: now,
      duration: 0.26,
      gain: 0.16,
      filterType: 'highpass',
      freqStart: 2200,
      freqEnd: 950,
      q: 1.5,
      ambience: true,
    });
    [1046.5, 740, 523.25, 311.13].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.03,
        duration: 0.18,
        type: 'sawtooth',
        freqStart: f,
        freqEnd: f * 0.62,
        gain: 0.092,
        filterFreq: 1950,
        ambience: true,
      });
    });
  }

  public playInvisibleCast(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Ethereal stealth cloak shimmer fade-out
    this.playNoise(ctx, {
      start: now,
      duration: 0.34,
      gain: 0.095,
      filterType: 'bandpass',
      freqStart: 2600,
      freqEnd: 620,
      q: 2.2,
      ambience: true,
    });
    this.playTone(ctx, {
      start: now,
      duration: 0.32,
      type: 'sine',
      freqStart: 720,
      freqEnd: 310,
      gain: 0.085,
      attack: 0.022,
      ambience: true,
    });
    this.playTone(ctx, {
      start: now + 0.06,
      duration: 0.26,
      type: 'triangle',
      freqStart: 1080,
      freqEnd: 520,
      gain: 0.055,
      attack: 0.02,
      ambience: true,
    });
  }

  public playInvisibleReveal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp uncloak shimmer pop
    this.playNoise(ctx, {
      start: now,
      duration: 0.14,
      gain: 0.08,
      filterType: 'bandpass',
      freqStart: 900,
      freqEnd: 2600,
      q: 2.0,
      ambience: true,
    });
    [440, 659.25, 880].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.036,
        duration: 0.15,
        type: 'triangle',
        freqStart: f,
        freqEnd: f * 1.12,
        gain: 0.082,
        ambience: true,
      });
    });
  }

  public playTurnTick(urgent: boolean): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, {
      start: now,
      duration: urgent ? 0.09 : 0.06,
      type: urgent ? 'triangle' : 'sine',
      freqStart: urgent ? 1046.5 : 784,
      freqEnd: urgent ? 880 : 720,
      gain: urgent ? 0.11 : 0.06,
      attack: 0.004,
    });
  }

  public playTurnTimeout(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 311.13].forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.12,
        duration: 0.22,
        type: 'sawtooth',
        freqStart: f,
        freqEnd: f * 0.88,
        gain: 0.11,
        filterFreq: 1100,
      });
    });
  }

  public playFootstep(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.9 + Math.random() * 0.22;
    this.playTone(ctx, {
      start: now,
      duration: 0.055,
      type: 'sine',
      freqStart: 135 * pitchJitter,
      freqEnd: 58 * pitchJitter,
      gain: 0.065,
      attack: 0.004,
    });
    this.playNoise(ctx, {
      start: now,
      duration: 0.045,
      gain: 0.045,
      filterType: 'bandpass',
      freqStart: 950 * pitchJitter,
      freqEnd: 480 * pitchJitter,
      q: 1.4,
    });
  }

  public playTurnSteal(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp upbeat DDTank-style double-turn chime arpeggio!
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.055,
        duration: 0.22,
        type: i === notes.length - 1 ? 'triangle' : 'sine',
        freqStart: f,
        freqEnd: f * 1.02,
        gain: i === notes.length - 1 ? 0.115 : 0.085,
        attack: 0.006,
        ambience: true,
      });
    });
  }

  public playRareDropAlert(tier: 'gold' | 'diamond' | 'legendary' | 'mythic' = 'legendary'): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      tier === 'diamond'
        ? [783.99, 1046.5, 1318.5, 1760, 2349.32, 3135.96]
        : tier === 'mythic'
        ? [587.33, 880, 1174.66, 1567.98, 2349.32]
        : tier === 'gold'
        ? [659.25, 987.77, 1318.5, 1975.53]
        : [523.25, 783.99, 1046.5, 1567.98];
    notes.forEach((f, i) => {
      this.playTone(ctx, {
        start: now + i * 0.048,
        duration: 0.34,
        type: i % 2 === 0 ? 'sine' : 'triangle',
        freqStart: f,
        freqEnd: f * 1.012,
        gain: 0.055 + (i === notes.length - 1 ? 0.025 : 0),
        attack: 0.008,
        ambience: true,
      });
    });
  }
}

export const sound = new SoundEngine();
