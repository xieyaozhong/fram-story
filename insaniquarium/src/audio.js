// Pure Web Audio API bouncy PopCap-inspired aquatic BGM & juicy SFX
const FREQ = {};
const N = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
for (let o = 1; o <= 7; o++) N.forEach((n, i) => { FREQ[n + o] = 440 * Math.pow(2, ((o + 1) * 12 + i - 69) / 12); });

const TRACKS = {
  tank1: {
    tempo: 138, wave: 'triangle',
    mel: [['C5',1],['E5',1],['G5',1],['A5',1],['G5',2],['E5',1],['G5',1],['F5',1],['D5',1],['B4',1],['D5',1],['C5',2],['G4',2],
          ['E5',1],['G5',1],['C6',1],['B5',1],['A5',2],['G5',2],['F5',1],['A5',1],['G5',1],['E5',1],['D5',2],[null,2]],
    bass: ['C3','G3','F3','G3','C3','A3','F3','G3'],
  },
  tank2: {
    tempo: 120, wave: 'sine',
    mel: [['A4',2],['C5',1],['E5',1],['G5',2],['E5',2],['F5',1],['E5',1],['D5',2],['E5',4],
          ['C5',1],['E5',1],['A5',2],['G5',2],['E5',2],['D5',2],['C5',2],['B4',4]],
    bass: ['A2','E3','F2','C3','D2','A2','E2','B2'],
  },
  tank3: {
    tempo: 110, wave: 'sine',
    mel: [['D5',2],['F5',2],['A5',2],['G5',2],['E5',2],['C5',2],['D5',4],
          ['A5',1],['G5',1],['F5',2],['E5',1],['D5',1],['C5',2],['D5',4],[null,4]],
    bass: ['D2','A2','C2','G2','A#2','F2','A2','E2'],
  },
  tank4: {
    tempo: 130, wave: 'triangle',
    mel: [['E5',1],['G5',1],['B5',2],['A5',1],['G5',1],['F#5',2],['G5',1],['E5',1],['D5',2],['E5',4],
          ['B5',1],['A5',1],['G5',1],['F#5',1],['E5',2],['B4',2],['C5',2],['D5',2],['E5',4]],
    bass: ['E3','B2','D3','A2','C3','G2','B2','F#2'],
  },
  alien: {
    tempo: 168, wave: 'sawtooth',
    mel: [['E4',1],['G4',1],['A#4',1],['A4',1],['E4',1],['G4',1],['C5',1],['B4',1],
          ['E4',1],['E5',1],['D#5',1],['D5',1],['C5',1],['B4',1],['A4',1],['G4',1]],
    bass: ['E2','E2','F2','E2','G2','F2','E2','B1'],
  },
};

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.track = null;
    this.timer = null;
    this.step = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(this.ctx.destination);
    this.bgm = this.ctx.createGain();
    this.bgm.gain.value = 0.22;
    this.bgm.connect(this.master);
    this.sfxG = this.ctx.createGain();
    this.sfxG.gain.value = 0.68;
    this.sfxG.connect(this.master);
    if (this.track) { const t = this.track; this.track = null; this.playBGM(t); }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  playBGM(name) {
    if (this.track === name) return;
    this.track = name;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (!this.ctx || !TRACKS[name]) return;
    this.step = 0;
    const tick = () => {
      if (this.track !== name) return;
      const tr = TRACKS[name];
      const [note, beats] = tr.mel[this.step % tr.mel.length];
      const ms = (60 / tr.tempo) * 500;
      const dur = (beats * ms) / 1000;
      const now = this.ctx.currentTime;
      if (note && FREQ[note]) {
        this._t(FREQ[note], tr.wave, now, dur * 0.85, tr.wave === 'sawtooth' ? 0.14 : 0.34, this.bgm);
      }
      if (this.step % 2 === 0) {
        const bn = tr.bass[Math.floor(this.step / 2) % tr.bass.length];
        if (FREQ[bn]) this._t(FREQ[bn], 'triangle', now, dur * 1.4, 0.24, this.bgm);
      }
      this.step++;
      this.timer = setTimeout(tick, beats * ms);
    };
    tick();
  }

  _t(f, type, start, dur, vol, dest, fEnd = null) {
    if (!this.ctx || !dest) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = type === 'sawtooth' ? 1400 : 3400;
    o.type = type;
    o.frequency.setValueAtTime(f, start);
    if (fEnd !== null) o.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), start + dur);
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(fl); fl.connect(g); g.connect(dest);
    o.start(start); o.stop(start + dur + 0.02);
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const d = this.sfxG;
    switch (name) {
      case 'drop':
        this._t(420, 'sine', now, 0.08, 0.32, d, 720);
        this._t(620, 'sine', now + 0.04, 0.06, 0.18, d, 980);
        break;
      case 'eat':
        this._t(300, 'triangle', now, 0.06, 0.35, d, 520);
        break;
      case 'coin': {
        if (now - this.lastCoinAt < 0.75) this.coinCombo = Math.min(8, this.coinCombo + 1);
        else this.coinCombo = 0;
        this.lastCoinAt = now;
        const base = 784 * Math.pow(1.06, this.coinCombo);
        this._t(base, 'sine', now, 0.09, 0.36, d);
        this._t(base * 1.5, 'sine', now + 0.05, 0.14, 0.32, d);
        break;
      }
      case 'diamond':
        [880, 1175, 1397, 1760].forEach((f, i) => this._t(f, 'triangle', now + i * 0.045, 0.16, 0.32, d));
        break;
      case 'buy':
        this._t(523, 'triangle', now, 0.07, 0.32, d);
        this._t(659, 'triangle', now + 0.05, 0.07, 0.32, d);
        this._t(784, 'triangle', now + 0.1, 0.12, 0.32, d);
        break;
      case 'grow':
        [440, 554, 659, 880].forEach((f, i) => this._t(f, 'sine', now + i * 0.04, 0.12, 0.25, d));
        break;
      case 'king':
        [523, 659, 784, 1046, 1319].forEach((f, i) => this._t(f, 'triangle', now + i * 0.06, 0.22, 0.35, d));
        break;
      case 'laser':
        this._t(1180, 'sawtooth', now, 0.11, 0.24, d, 220);
        this._t(680, 'square', now, 0.07, 0.14, d, 140);
        break;
      case 'alien_boom':
        this._t(220, 'sawtooth', now, 0.35, 0.38, d, 42);
        this._t(140, 'square', now + 0.04, 0.32, 0.22, d, 45);
        [523, 659, 784].forEach((f, i) => this._t(f, 'triangle', now + 0.22 + i * 0.06, 0.18, 0.28, d));
        break;
      case 'siren':
        this._t(640, 'sawtooth', now, 0.22, 0.22, d, 920);
        this._t(920, 'sawtooth', now + 0.22, 0.22, 0.22, d, 640);
        break;
      case 'die':
        this._t(340, 'sine', now, 0.28, 0.24, d, 120);
        break;
      case 'birth':
        this._t(520, 'sine', now, 0.1, 0.28, d, 880);
        break;
      case 'hatch':
        [523, 587, 659, 784, 1046, 1319, 1568].forEach((f, i) => this._t(f, 'triangle', now + i * 0.07, 0.28, 0.36, d));
        break;
      case 'error':
        this._t(190, 'square', now, 0.12, 0.18, d, 140);
        break;
    }
  }
}
