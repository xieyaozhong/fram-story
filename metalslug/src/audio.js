// METAL SLUG (越南大戰) — Authentic NeoGeo YM2610 Rock-Brass Chiptune BGM, Punchy Gunfire SFX & Arcade Announcer!

export class MetalSlugAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.bgmTimer = null;
    this.currentTrack = null;
    this.step = 0;
    this.noiseBuf = null;
    this._sfxLast = Object.create(null);
    this._lastAnnounce = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.52;
      this.bgmGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.92;
      this.sfxGain.connect(this.master);

      // Shared white-noise buffer for explosions, gunshots, and snare drums!
      const sr = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, sr * 1.2, sr);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.42;
    if (this.muted && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    return this.muted;
  }

  // Classic Arcade Voice Callout — Non-Blocking Synth Fanfare + Rate-Limited Async Speech (Zero Main-Thread Freeze!)
  announce(phrase) {
    if (this.muted) return;
    // Instant crisp NeoGeo radio-squelch chime!
    this.playTone(660, 0.055, 'square', 0.13, 0.0);
    this.playTone(990, 0.075, 'square', 0.11, 0.045);
    const now = performance.now();
    if (now - this._lastAnnounce < 1600) return;
    this._lastAnnounce = now;
    setTimeout(() => {
      try {
        if (!this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window && !window.speechSynthesis.speaking) {
          const u = new SpeechSynthesisUtterance(phrase);
          u.lang = 'en-US';
          u.rate = 1.24;
          u.pitch = 0.72;
          u.volume = 0.72;
          window.speechSynthesis.speak(u);
        }
      } catch {}
    }, 0);
  }

  playTone(freq, dur, type = 'square', vol = 0.2, delay = 0, slideTo = null, dest = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.015);
  }

  playNoise(dur, filterFreq = 1200, filterType = 'bandpass', vol = 0.35, delay = 0, dest = null) {
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(filterFreq, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  sfx(kind) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    // Per-SFX rate limiter prevents Web Audio node saturation & GC crackle during heavy firefights!
    const now = performance.now();
    const minGap = kind === 'hit_metal' ? 48
      : (kind === 'H' || kind === 'pistol' ? 46
        : (kind === 'item_bounce' || kind === 'explosion' || kind === 'enemy_ko' ? 54
          : (kind === 'L' || kind === 'F' ? 60 : 28)));
    if (now - (this._sfxLast[kind] || 0) < minGap) return;
    this._sfxLast[kind] = now;
    switch (kind) {
      case 'pistol':
        this.playNoise(0.06, 2400, 'highpass', 0.28);
        this.playTone(460, 0.055, 'sawtooth', 0.16, 0, 110);
        break;
      case 'H': // Heavy Machine Gun chunky clatter!
        this.playNoise(0.075, 1650, 'bandpass', 0.34);
        this.playTone(320, 0.06, 'sawtooth', 0.2, 0, 82);
        break;
      case 'S': // Booming Shotgun blast!
        this.playNoise(0.24, 900, 'lowpass', 0.62);
        this.playTone(170, 0.18, 'sawtooth', 0.32, 0, 38);
        break;
      case 'R': // Rocket Launcher whoosh!
        this.playNoise(0.22, 1400, 'bandpass', 0.38);
        this.playTone(220, 0.2, 'triangle', 0.24, 0, 520);
        break;
      case 'F': // Flame roar
        this.playNoise(0.18, 650, 'lowpass', 0.42);
        this.playTone(140, 0.14, 'sawtooth', 0.14, 0, 90);
        break;
      case 'L': // Piercing Laser zap!
        this.playTone(1380, 0.14, 'sawtooth', 0.24, 0, 340);
        this.playTone(2100, 0.1, 'sine', 0.16, 0, 620);
        break;
      case 'knife':
        this.playNoise(0.08, 3600, 'highpass', 0.26);
        this.playTone(900, 0.07, 'triangle', 0.15, 0, 260);
        break;
      case 'grenade_throw':
        this.playTone(380, 0.08, 'triangle', 0.16, 0, 620);
        break;
      case 'cannon': // SV-001 heavy tank cannon!
        this.playNoise(0.28, 700, 'lowpass', 0.65);
        this.playTone(140, 0.22, 'sawtooth', 0.38, 0, 34);
        break;
      case 'explosion':
        this.playNoise(0.36, 520, 'lowpass', 0.68);
        this.playTone(115, 0.3, 'sawtooth', 0.36, 0, 26);
        break;
      case 'big_explosion':
        this.playNoise(0.75, 420, 'lowpass', 0.85);
        this.playTone(96, 0.6, 'sawtooth', 0.45, 0, 22);
        this.playNoise(0.45, 950, 'bandpass', 0.4, 0.12);
        break;
      case 'hit_metal':
        this.playTone(980, 0.045, 'square', 0.12, 0, 520);
        this.playNoise(0.035, 3200, 'highpass', 0.16);
        break;
      case 'crate_break':
        this.playNoise(0.16, 850, 'bandpass', 0.42);
        this.playTone(210, 0.12, 'triangle', 0.24, 0, 72);
        this.playNoise(0.09, 2400, 'highpass', 0.22, 0.04);
        break;
      case 'bounce':
        this.playTone(620, 0.055, 'triangle', 0.18, 0, 310);
        this.playNoise(0.03, 2800, 'highpass', 0.14);
        break;
      case 'warning':
        this.playTone(440, 0.18, 'sawtooth', 0.22, 0, 880);
        this.playTone(440, 0.18, 'sawtooth', 0.22, 0.22, 880);
        break;
      case 'boss_charge':
        this.playTone(240, 0.35, 'sawtooth', 0.18, 0, 1120);
        break;
      case 'combo':
        this.playTone(660, 0.06, 'square', 0.16, 0);
        this.playTone(990, 0.09, 'square', 0.18, 0.05);
        break;
      case 'C': // Enemy Chaser homing missile launch!
        this.playTone(320, 0.14, 'triangle', 0.22, 0, 860);
        this.playNoise(0.16, 2200, 'bandpass', 0.3);
        break;
      case 'hadouken': // Hyakutaro blue energy blast!
        this.playTone(540, 0.18, 'sawtooth', 0.22, 0, 1280);
        this.playTone(820, 0.16, 'sine', 0.2, 0.04, 1640);
        break;
      case 'fat': // Iconic comical Fat Mode power-up chime!
        this.playTone(220, 0.1, 'square', 0.22, 0, 330);
        this.playTone(330, 0.1, 'square', 0.24, 0.09, 440);
        this.playTone(180, 0.18, 'sawtooth', 0.26, 0.18, 120);
        break;
      case 'allen_laugh': // Allen O'Neil maniacal staccato battle laugh!
        this.playTone(310, 0.07, 'sawtooth', 0.24, 0.0, 240);
        this.playTone(340, 0.07, 'sawtooth', 0.24, 0.09, 260);
        this.playTone(370, 0.07, 'sawtooth', 0.24, 0.18, 280);
        this.playTone(410, 0.12, 'sawtooth', 0.26, 0.27, 210);
        break;
      case 'I': // Iron Lizard skittering rocket launch!
        this.playNoise(0.14, 1900, 'bandpass', 0.32);
        this.playTone(280, 0.12, 'sawtooth', 0.18, 0, 520);
        break;
      case 'D': // Drop Shot bouncy mine pop!
        this.playTone(460, 0.09, 'triangle', 0.22, 0, 220);
        break;
      case 'G': // Super Grenade thunderous thump!
        this.playNoise(0.2, 650, 'lowpass', 0.52);
        this.playTone(170, 0.16, 'sawtooth', 0.28, 0, 54);
        break;
      case 'transform': // Mummy / Zombie curse eerie chime!
        this.playTone(520, 0.14, 'sawtooth', 0.2, 0, 210);
        this.playTone(390, 0.2, 'triangle', 0.2, 0.1, 140);
        break;
      case 'cure': // Antidote / Medkit cure sparkle!
        this.playTone(587, 0.08, 'sine', 0.2, 0);
        this.playTone(880, 0.1, 'sine', 0.22, 0.07);
        this.playTone(1318, 0.16, 'sine', 0.24, 0.14);
        break;
      case 'blood_vomit': // Iconic MS3 Zombie full-screen crimson blood beam!
        this.playNoise(0.62, 420, 'lowpass', 0.78);
        this.playTone(165, 0.55, 'sawtooth', 0.36, 0, 48);
        break;
      case 'slide': // MS5 combat dodge slide whoosh!
        this.playNoise(0.14, 2400, 'bandpass', 0.28);
        this.playTone(360, 0.1, 'triangle', 0.14, 0, 140);
        break;
      case 'swap': // MS6 dual-weapon quick swap click!
        this.playTone(760, 0.05, 'square', 0.16, 0, 1080);
        break;
      case 'secret_hit': // Hidden background treasure spot chime!
        this.playTone(1320, 0.055, 'sine', 0.16, 0, 1760);
        break;
      case 'secret_open': // Hidden secret treasure fanfare!
        this.playTone(784, 0.07, 'square', 0.2, 0);
        this.playTone(1046, 0.08, 'square', 0.22, 0.06);
        this.playTone(1568, 0.16, 'square', 0.24, 0.12);
        break;
      case 'vulcan_punch': // Ralf MS6 blazing rapid Vulcan Punch!
        this.playNoise(0.14, 1100, 'bandpass', 0.45);
        this.playTone(260, 0.07, 'sawtooth', 0.26, 0, 95);
        this.playTone(320, 0.07, 'sawtooth', 0.26, 0.055, 110);
        this.playTone(390, 0.09, 'sawtooth', 0.28, 0.11, 80);
        break;
      case 'backbreaker': // Clark MS6 Argentine Backbreaker slam!
        this.playNoise(0.22, 700, 'lowpass', 0.54);
        this.playTone(240, 0.14, 'triangle', 0.28, 0, 62);
        this.playTone(540, 0.1, 'square', 0.18, 0.08, 880);
        break;
      case 'shield_block': // Ralf Tough Armor Shield deflect!
        this.playTone(880, 0.08, 'square', 0.22, 0, 440);
        this.playTone(1320, 0.14, 'triangle', 0.24, 0.05, 1760);
        this.playNoise(0.08, 2800, 'highpass', 0.26);
        break;
      case 'boss_phase2': // Boss 50% HP armor blowout roar!
        this.playNoise(0.5, 580, 'lowpass', 0.72);
        this.playTone(440, 0.14, 'sawtooth', 0.26, 0, 880);
        this.playTone(580, 0.2, 'sawtooth', 0.26, 0.14, 1120);
        break;
      case 'rush_up': // MS6 Rush Blaster multiplier level up!
        this.playTone(880, 0.06, 'square', 0.16, 0, 1174);
        this.playTone(1174, 0.09, 'square', 0.18, 0.05, 1568);
        break;
      case 'rumi_bump': // Rumi Aikawa startled supply drop cascade!
        this.playTone(920, 0.06, 'triangle', 0.2, 0, 1380);
        this.playTone(1174, 0.07, 'square', 0.18, 0.06, 1568);
        this.playTone(784, 0.09, 'square', 0.18, 0.12, 1046);
        break;
      case 'jet_boost': // Slugnoid double-jump jet thruster!
        this.playNoise(0.18, 1600, 'bandpass', 0.36);
        this.playTone(280, 0.16, 'sawtooth', 0.2, 0, 640);
        break;
      case 'chute_cut': // Parachute shroud-line snap & billowing fabric rip!
        this.playNoise(0.16, 2200, 'bandpass', 0.34);
        this.playTone(540, 0.08, 'triangle', 0.16, 0, 190);
        break;
      case 'item_bounce': // Classic subtle NeoGeo item ground bounce clink!
        this.playTone(520, 0.045, 'triangle', 0.11, 0, 310);
        break;
      case 'food_eat': // Crunchy juicy arcade food bite chime!
        this.playNoise(0.06, 1800, 'bandpass', 0.2);
        this.playTone(440, 0.06, 'square', 0.16, 0, 660);
        this.playTone(660, 0.08, 'square', 0.16, 0.055, 880);
        break;
      case 'hurry_up': // Classic urgent NeoGeo HURRY UP arcade warning beep!
        this.playTone(980, 0.08, 'square', 0.22, 0);
        this.playTone(740, 0.08, 'square', 0.22, 0.09);
        this.playTone(980, 0.12, 'square', 0.24, 0.18);
        break;
      case 'metalish': // MS4 Metalish Golden Emblem fever fanfare!
        this.playTone(659, 0.07, 'square', 0.22, 0);
        this.playTone(880, 0.07, 'square', 0.22, 0.06);
        this.playTone(1174, 0.08, 'square', 0.24, 0.12);
        this.playTone(1568, 0.16, 'square', 0.26, 0.18);
        break;
      case 'squish': // Comical NeoGeo cartoon tank-crush pancake squish!
        this.playNoise(0.11, 900, 'bandpass', 0.34);
        this.playTone(280, 0.1, 'sawtooth', 0.2, 0, 72);
        break;
      case 'cluck': // Cute village chicken cluck / egg pop!
        this.playTone(720, 0.045, 'triangle', 0.16, 0, 1080);
        this.playTone(540, 0.05, 'triangle', 0.14, 0.05, 820);
        break;
      case 'enemy_ko':
        this.playTone(380, 0.14, 'sawtooth', 0.18, 0, 120);
        break;
      case 'pickup':
        this.playTone(587, 0.07, 'square', 0.2, 0);
        this.playTone(880, 0.08, 'square', 0.22, 0.06);
        this.playTone(1174, 0.14, 'square', 0.22, 0.12);
        break;
      case 'coin':
        this.playTone(1046, 0.06, 'square', 0.18, 0);
        this.playTone(1568, 0.1, 'square', 0.2, 0.05);
        break;
      case 'tank_board':
        this.playTone(220, 0.08, 'square', 0.22, 0, 440);
        this.playTone(440, 0.12, 'sawtooth', 0.22, 0.07, 660);
        break;
      case 'jump':
        this.playTone(260, 0.09, 'triangle', 0.14, 0, 480);
        break;
      case 'player_die':
        this.playTone(420, 0.16, 'sawtooth', 0.26, 0, 140);
        this.playTone(220, 0.34, 'sawtooth', 0.26, 0.14, 65);
        break;
      case 'select':
        this.playTone(520, 0.06, 'square', 0.18, 0, 780);
        break;
    }
  }

  // ==================== DRIVING NEOGEO MILITARY ROCK BGM SEQUENCER ====================
  playTrack(trackId) {
    if (this.currentTrack === trackId && this.bgmTimer) return;
    this.stopTrack();
    this.currentTrack = trackId;
    this.step = 0;

    // Note frequencies helper
    const N = {
      0: 0,
      E2: 82.4, F2: 87.3, G2: 98.0, A2: 110.0, Bb2: 116.5, B2: 123.5,
      C3: 130.8, D3: 146.8, Eb3: 155.6, E3: 164.8, F3: 174.6, Fs3: 185.0, G3: 196.0, Ab3: 207.7, A3: 220.0, Bb3: 233.1, B3: 246.9,
      C4: 261.6, Cs4: 277.2, D4: 293.7, Eb4: 311.1, E4: 329.6, F4: 349.2, Fs4: 370.0, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.2, B4: 493.9,
      C5: 523.3, D5: 587.3, Eb5: 622.3, E5: 659.3, F5: 698.5, G5: 784.0, A5: 880.0,
    };

    const TRACKS = {
      select: {
        bpm: 136,
        lead: [N.E4, 0, N.G4, N.A4, N.B4, 0, N.A4, N.G4, N.E4, 0, N.D4, N.E4, N.G4, 0, 0, 0],
        bass: [N.E2, N.E2, N.E3, N.E2, N.G2, N.G2, N.A2, N.B2, N.E2, N.E2, N.D3, N.B2, N.E2, N.G2, N.A2, N.B2],
      },
      mission1: { // Heroic Military Jungle March-Rock!
        bpm: 154,
        lead: [
          N.E4, N.E4, 0, N.G4, N.A4, 0, N.B4, N.A4, N.G4, 0, N.E4, N.D4, N.E4, 0, N.G4, 0,
          N.A4, N.A4, 0, N.C5, N.D5, 0, N.C5, N.B4, N.A4, 0, N.G4, N.Fs4, N.E4, 0, 0, 0,
        ],
        bass: [
          N.E2, N.E2, N.E3, N.E2, N.E2, N.G2, N.A2, N.B2, N.C3, N.C3, N.G2, N.C3, N.D3, N.D3, N.A2, N.D3,
          N.A2, N.A2, N.E3, N.A2, N.D3, N.D3, N.A2, N.D3, N.B2, N.B2, N.Fs3, N.B2, N.E2, N.G2, N.A2, N.B2,
        ],
      },
      mission2: { // Ruined Canal City — Jazzy Funk-Rock Brass Groove (Classic M2 vibe!)
        bpm: 146,
        lead: [
          N.D4, 0, N.F4, N.G4, N.A4, 0, N.C5, N.A4, N.G4, N.F4, N.D4, 0, N.C4, N.D4, N.F4, 0,
          N.G4, 0, N.Bb4, N.A4, N.G4, N.F4, N.E4, N.D4, N.C4, N.E4, N.G4, N.A4, N.D4, 0, 0, 0,
        ],
        bass: [
          N.D3, N.D3, N.A2, N.D3, N.F2, N.F2, N.C3, N.F2, N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.C3, N.A2,
          N.Bb2, N.Bb2, N.F2, N.Bb2, N.A2, N.A2, N.E3, N.A2, N.G2, N.A2, N.C3, N.A2, N.D3, N.C3, N.A2, N.G2,
        ],
      },
      mission3: { // Snowy Mountain Ridge — Driving Alpine Heroic March!
        bpm: 156,
        lead: [
          N.B4, 0, N.D5, N.E5, N.D5, N.B4, N.A4, 0, N.G4, N.A4, N.B4, N.D5, N.E5, 0, 0, 0,
          N.G5, 0, N.E5, N.D5, N.B4, N.A4, N.G4, N.A4, N.B4, 0, N.A4, N.G4, N.E4, 0, 0, 0,
        ],
        bass: [
          N.E2, N.E2, N.B2, N.E2, N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.E3, N.A2, N.B2, N.B2, N.Fs3, N.B2,
          N.C3, N.C3, N.G2, N.C3, N.D3, N.D3, N.A2, N.D3, N.B2, N.B2, N.Fs3, N.B2, N.E2, N.G2, N.A2, N.B2,
        ],
      },
      mission4: { // Red Canyon Convoy — Desert Phrygian Groove!
        bpm: 158,
        lead: [
          N.E4, N.F4, N.Ab4, N.A4, N.Ab4, N.F4, N.E4, 0, N.E4, N.F4, N.Ab4, N.B4, N.C5, N.B4, N.Ab4, 0,
          N.A4, 0, N.Ab4, N.F4, N.E4, 0, N.D4, N.E4, N.F4, N.Ab4, N.F4, N.E4, N.E4, 0, 0, 0,
        ],
        bass: [
          N.E2, N.E2, N.F2, N.E2, N.E2, N.Ab3, N.F2, N.E2, N.E2, N.E2, N.F2, N.E2, N.A2, N.Ab3, N.F2, N.E2,
          N.F2, N.F2, N.C3, N.F2, N.E2, N.E2, N.B2, N.E2, N.D3, N.D3, N.F2, N.F2, N.E2, N.E2, N.E3, N.B2,
        ],
      },
      mission5: { // War-Torn Metropolis — Urgent Heavy Urban Assault!
        bpm: 166,
        lead: [
          N.C5, N.C5, 0, N.Eb5, N.D5, N.C5, N.Bb4, 0, N.G4, N.Bb4, N.C5, N.Eb5, N.F5, 0, N.Eb5, N.D5,
          N.C5, 0, N.Bb4, N.G4, N.Ab4, 0, N.G4, N.F4, N.G4, N.Bb4, N.C5, N.D5, N.C5, 0, 0, 0,
        ],
        bass: [
          N.C3, N.C3, N.G2, N.C3, N.Bb2, N.Bb2, N.F2, N.Bb2, N.Ab3, N.Ab3, N.Eb3, N.Ab3, N.G2, N.G2, N.D3, N.G2,
          N.F2, N.F2, N.C3, N.F2, N.G2, N.G2, N.D3, N.G2, N.Ab3, N.Bb2, N.C3, N.G2, N.C3, N.G2, N.Bb2, N.G2,
        ],
      },
      mission6: { // Final Bridge — Morden's Citadel High-Stakes Finale!
        bpm: 168,
        lead: [
          N.A4, 0, N.C5, N.D5, N.E5, 0, N.D5, N.C5, N.B4, 0, N.G4, N.A4, N.B4, 0, N.E4, 0,
          N.F4, N.A4, N.C5, N.B4, N.A4, 0, N.G4, N.E4, N.A4, N.C5, N.E5, N.G5, N.A5, 0, 0, 0,
        ],
        bass: [
          N.A2, N.A2, N.E3, N.A2, N.G2, N.G2, N.D3, N.G2, N.F2, N.F2, N.C3, N.F2, N.E2, N.E2, N.B2, N.E2,
          N.F2, N.F2, N.C3, N.F2, N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.E3, N.G2, N.A2, N.E3, N.A2, 0,
        ],
      },
      miniboss: { // Allen O'Neil — Frantic M60 Thrash Riff!
        bpm: 180,
        lead: [
          N.A4, N.A4, N.C5, N.A4, N.Eb5, N.D5, N.C5, N.A4, N.G4, N.A4, N.C5, N.D5, N.E5, N.Eb5, N.D5, N.C5,
        ],
        bass: [
          N.A2, N.A2, N.A2, N.C3, N.A2, N.A2, N.Eb3, N.D3, N.G2, N.G2, N.A2, N.C3, N.E2, N.G2, N.A2, N.G2,
        ],
      },
      ms2_pyramid: { // MS2/X — Mysterious Egyptian Tomb Percussion & Phrygian Hook!
        bpm: 148,
        lead: [
          N.D4, N.Eb4, N.Fs4, N.G4, N.Fs4, N.Eb4, N.D4, 0, N.A4, N.Bb4, N.A4, N.G4, N.Fs4, N.Eb4, N.D4, 0,
          N.G4, N.A4, N.Bb4, N.A4, N.G4, N.Fs4, N.Eb4, N.D4, N.Fs4, N.G4, N.Fs4, N.Eb4, N.D4, 0, 0, 0,
        ],
        bass: [
          N.D3, N.D3, N.Eb3, N.D3, N.D3, N.A2, N.Eb3, N.D3, N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.D3, N.A2,
          N.Bb2, N.Bb2, N.F2, N.Bb2, N.A2, N.A2, N.Eb3, N.D3, N.G2, N.A2, N.Bb2, N.A2, N.D3, N.C3, N.A2, N.D3,
        ],
      },
      ms2_ufo: { // MS2/X — Martian Mothership Sci-Fi Synth March!
        bpm: 162,
        lead: [
          N.E5, 0, N.G5, N.Fs4, N.E5, 0, N.C5, N.B4, N.A4, N.C5, N.E5, N.D5, N.C5, N.B4, N.A4, 0,
          N.B4, N.D5, N.Fs4, N.G4, N.B4, N.E5, N.D5, N.C5, N.B4, N.A4, N.G4, N.Fs4, N.E4, 0, 0, 0,
        ],
        bass: [
          N.E2, N.E3, N.E2, N.G2, N.A2, N.A2, N.E3, N.A2, N.C3, N.C3, N.G2, N.C3, N.B2, N.B2, N.Fs3, N.B2,
          N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.E3, N.A2, N.B2, N.C3, N.B2, N.A2, N.E2, N.G2, N.B2, N.E3,
        ],
      },
      ms3_zombie: { // MS3 — Midnight Horror Synth-Rock!
        bpm: 152,
        lead: [
          N.C4, N.Eb4, N.G4, N.Fs4, N.G4, 0, N.Eb4, N.C4, N.Ab4, N.G4, N.F4, N.Eb4, N.D4, 0, N.G4, 0,
          N.C5, 0, N.Bb4, N.Ab4, N.G4, N.F4, N.Eb4, N.D4, N.Eb4, N.G4, N.F4, N.D4, N.C4, 0, 0, 0,
        ],
        bass: [
          N.C3, N.C3, N.G2, N.C3, N.Ab3, N.Ab3, N.Eb3, N.Ab3, N.F2, N.F2, N.C3, N.F2, N.G2, N.G2, N.D3, N.G2,
          N.C3, N.C3, N.Bb2, N.Ab3, N.G2, N.G2, N.F2, N.G2, N.Ab3, N.Bb2, N.G2, N.D3, N.C3, N.G2, N.C3, 0,
        ],
      },
      ms3_space: { // MS3 Final Mission — Iconic Heroic Cosmic Space Assault!
        bpm: 170,
        lead: [
          N.A4, N.E5, N.D5, N.C5, N.B4, N.C5, N.D5, N.E5, N.F5, 0, N.E5, N.D5, N.C5, N.B4, N.A4, 0,
          N.G4, N.B4, N.D5, N.G5, N.F5, N.E5, N.D5, N.C5, N.E5, N.G5, N.A5, 0, N.E5, 0, 0, 0,
        ],
        bass: [
          N.A2, N.A2, N.E3, N.A2, N.G2, N.G2, N.D3, N.G2, N.F2, N.F2, N.C3, N.F2, N.E2, N.E2, N.B2, N.E2,
          N.G2, N.G2, N.D3, N.G2, N.C3, N.C3, N.G2, N.C3, N.D3, N.E3, N.A2, N.E3, N.A2, N.G2, N.E2, 0,
        ],
      },
      ms5_temple: { // MS5 — Heavy Metal Guitar Shred (Iconic MS5 Heavy Rock!)
        bpm: 176,
        lead: [
          N.E4, N.G4, N.A4, N.Bb4, N.A4, N.G4, N.E4, N.D4, N.E4, N.G4, N.B4, N.A4, N.G4, N.Fs4, N.E4, 0,
          N.C5, N.B4, N.A4, N.G4, N.Fs4, N.G4, N.A4, N.B4, N.E5, N.D5, N.B4, N.A4, N.E4, 0, 0, 0,
        ],
        bass: [
          N.E2, N.E2, N.E2, N.G2, N.A2, N.A2, N.G2, N.E2, N.E2, N.E2, N.B2, N.A2, N.G2, N.Fs3, N.E2, N.D3,
          N.C3, N.C3, N.B2, N.A2, N.G2, N.G2, N.A2, N.B2, N.E2, N.G2, N.B2, N.A2, N.E2, N.E2, N.B2, N.E2,
        ],
      },
      ms6_hive: { // MS6 — Final Alien Hive Climax!
        bpm: 180,
        lead: [
          N.D5, 0, N.F5, N.E5, N.D5, N.C5, N.Bb4, N.A4, N.G4, N.Bb4, N.D5, N.F5, N.G5, 0, N.F5, N.E5,
          N.D5, N.C5, N.Bb4, N.A4, N.G4, N.A4, N.Bb4, N.C5, N.D5, N.F5, N.A5, 0, N.D5, 0, 0, 0,
        ],
        bass: [
          N.D3, N.D3, N.A2, N.D3, N.C3, N.C3, N.G2, N.C3, N.Bb2, N.Bb2, N.F2, N.Bb2, N.A2, N.A2, N.E3, N.A2,
          N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.E3, N.A2, N.Bb2, N.C3, N.D3, N.A2, N.D3, N.A2, N.F2, 0,
        ],
      },
      boss: { // STEEL BEAST — Heavy Industrial Metal Boss!
        bpm: 174,
        lead: [
          N.E4, N.E4, N.Bb4, N.E4, N.A4, N.E4, N.G4, N.Fs4, N.E4, N.E4, N.C5, N.B4, N.Bb4, N.A4, N.G4, N.Fs4,
        ],
        bass: [
          N.E2, N.E2, N.E2, N.Bb2, N.E2, N.E2, N.A2, N.G2, N.E2, N.E2, N.E2, N.C3, N.B2, N.Bb2, N.A2, N.G2,
        ],
      },
      victory: {
        bpm: 148,
        lead: [N.C4, N.E4, N.G4, N.C5, 0, N.G4, N.C5, N.E5, N.D5, N.C5, N.D5, N.E5, N.C5, 0, 0, 0],
        bass: [N.C3, N.G2, N.C3, N.G2, N.F2, N.C3, N.G2, N.D3, N.C3, N.G2, N.G2, N.D3, N.C3, 0, 0, 0],
      },
    };

    const tr = TRACKS[trackId] || TRACKS.mission1;
    const stepMs = (60 / tr.bpm / 2) * 1000; // 8th-note driving tempo

    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running' || (typeof document !== 'undefined' && document.hidden)) return;
      const idx = this.step;
      const lNote = tr.lead[idx % tr.lead.length];
      const bNote = tr.bass[idx % tr.bass.length];

      if (lNote) {
        const leadType = trackId === 'boss' ? 'sawtooth' : 'square';
        this.playTone(lNote, stepMs / 1000 * 0.85, leadType, 0.12, 0, null, this.bgmGain);
        // NeoGeo YM2610-style warm brass fifth / octave harmonic double on strong beats!
        if (idx % 2 === 0) {
          this.playTone(lNote * (trackId === 'boss' ? 1.498 : 0.5), stepMs / 1000 * 0.72, 'triangle', 0.085, 0, null, this.bgmGain);
        }
      }
      if (bNote) {
        this.playTone(bNote, stepMs / 1000 * 0.9, 'sawtooth', 0.17, 0, null, this.bgmGain);
        if (idx % 4 === 0) {
          this.playTone(bNote * 0.5, stepMs / 1000 * 0.65, 'sine', 0.14, 0, null, this.bgmGain);
        }
      }
      // Arcade Rock Drums (Punchy Kick, Crisp Snare, Ride/Hi-Hat & Occasional Fill)
      const beat = idx % 8;
      if (beat === 0 || beat === 3 || beat === 4) {
        this.playTone(138, 0.085, 'sine', 0.3, 0, 36, this.bgmGain);
      }
      if (beat === 2 || beat === 6 || (idx % 32 === 31)) {
        this.playNoise(0.09, 1850, 'highpass', 0.24, 0, this.bgmGain);
        this.playTone(190, 0.05, 'triangle', 0.14, 0, 95, this.bgmGain);
      } else {
        this.playNoise(0.025, 6400, 'highpass', 0.075, 0, this.bgmGain);
      }
      this.step++;
    }, stepMs);
  }

  stopTrack() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = null;
  }
}
