// Original Web Audio retro dreamy lounge-synth BGM & juicy rising-pitch poker SFX.

const FREQ = {};
const NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
for (let o = 1; o <= 7; o++) {
  NAMES.forEach((n, i) => { FREQ[n + o] = 440 * Math.pow(2, ((o + 1) * 12 + i - 69) / 12); });
}

// Original hypnotic dreamy electric-piano progression (inspired by retro 7/4 lounge mood)
const CHORDS = {
  main: [
    ['D3','F3','A3','C4','E4'],
    ['D3','F3','A3','C4','E4'],
    ['A#2','D3','F3','A3','C4'],
    ['G2','A#2','D3','F3','A3'],
  ],
  boss: [
    ['C3','D#3','G3','A#3','D4'],
    ['G#2','C3','D#3','G3','A#3'],
    ['F2','G#2','C3','D#3','G3'],
    ['G2','B2','D3','F3','G#3'],
  ],
  shop: [
    ['F3','A3','C4','E4','G4'],
    ['D3','F3','A3','C4','E4'],
    ['A#2','D3','F3','A3','D4'],
    ['C3','E3','G3','A#3','D4'],
  ],
};

const MELODY = {
  main: ['A4',null,'E5','D5',null,'C5','A4', 'F4',null,'A4','G4',null,'E4',null],
  boss: ['G4',null,'D#5','D5',null,'C5','G4', 'G#4',null,'F4','G4',null,'D4',null],
  shop: ['C5','E5',null,'G5','F5',null,'D5', 'A4','C5',null,'D5','E5',null,'G4'],
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.mode = 'main';
    this.timer = null;
    this.step = 0;
    this.pitchStep = 0;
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
    this.master.gain.value = this.muted ? 0 : 0.45;
    this.master.connect(this.ctx.destination);
    this.bgmG = this.ctx.createGain();
    this.bgmG.gain.value = 0.20;
    this.bgmG.connect(this.master);
    this.sfxG = this.ctx.createGain();
    this.sfxG.gain.value = 0.72;
    this.sfxG.connect(this.master);
    this._startBGM();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  setMode(mode) {
    this.mode = CHORDS[mode] ? mode : 'main';
  }

  resetPitch() {
    this.pitchStep = 0;
  }

  _startBGM() {
    if (this.timer) return;
    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const m = this.mode;
      const beatMs = m === 'boss' ? 285 : 320;
      const mel = MELODY[m];
      const chords = CHORDS[m];
      const stepInBar = this.step % 7; // hypnotic 7-beat cycle
      if (stepInBar === 0) {
        const bar = Math.floor(this.step / 7) % chords.length;
        const ch = chords[bar];
        ch.forEach((n, idx) => {
          const f = FREQ[n];
          if (f) this._tone(f, idx === 0 ? 'triangle' : 'sine', now + idx * 0.015, (beatMs * 6.4) / 1000, idx === 0 ? 0.16 : 0.075, this.bgmG, 1100);
        });
      }
      const mn = mel[this.step % mel.length];
      if (mn && FREQ[mn]) {
        this._tone(FREQ[mn], 'triangle', now, (beatMs * 1.4) / 1000, 0.11, this.bgmG, 1650);
      }
      this.step++;
      this.timer = setTimeout(tick, beatMs);
    };
    tick();
  }

  _tone(freq, type, start, dur, vol, dest, cutoff = 3200, freqEnd = null) {
    if (!this.ctx || !dest) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = cutoff;
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), start);
    if (freqEnd !== null) o.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur);
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    o.connect(fl); fl.connect(g); g.connect(dest);
    o.start(start); o.stop(start + dur + 0.02);
  }

  _noise(start, dur, vol, hp = 1200) {
    if (!this.ctx || !this.sfxG) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'highpass'; fl.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(fl); fl.connect(g); g.connect(this.sfxG);
    src.start(start);
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const d = this.sfxG;
    switch (name) {
      case 'hover':
        this._tone(520 + Math.random() * 90, 'sine', now, 0.025, 0.06, d, 2200);
        break;
      case 'select':
        this._noise(now, 0.04, 0.14, 1800);
        this._tone(480, 'triangle', now, 0.055, 0.2, d, 2800, 680);
        break;
      case 'deselect':
        this._tone(440, 'triangle', now, 0.045, 0.15, d, 2200, 310);
        break;
      case 'card':
        this._noise(now, 0.055, 0.18, 1400);
        this._tone(260, 'sine', now, 0.045, 0.12, d, 1800, 420);
        break;
      case 'chip': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(640 * mult, 'triangle', now, 0.09, 0.30, d, 3800);
        this._tone(960 * mult, 'sine', now + 0.018, 0.10, 0.20, d, 4200);
        break;
      }
      case 'mult': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(320 * mult, 'sawtooth', now, 0.11, 0.18, d, 1800);
        this._tone(480 * mult, 'triangle', now, 0.12, 0.28, d, 3000);
        break;
      }
      case 'xmult': {
        const mult = Math.pow(1.06, Math.min(20, this.pitchStep++));
        this._tone(220 * mult, 'sawtooth', now, 0.22, 0.22, d, 2200, 330 * mult);
        this._tone(440 * mult, 'triangle', now, 0.22, 0.32, d, 3600, 660 * mult);
        this._tone(880 * mult, 'sine', now + 0.02, 0.18, 0.18, d, 4600);
        break;
      }
      case 'retrigger':
        this._tone(740, 'square', now, 0.05, 0.10, d, 2400);
        this._tone(980, 'square', now + 0.045, 0.06, 0.10, d, 2600);
        break;
      case 'coin':
        this._tone(988, 'sine', now, 0.08, 0.28, d);
        this._tone(1319, 'sine', now + 0.05, 0.14, 0.28, d);
        break;
      case 'buy':
        [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.04, 0.12, 0.26, d));
        break;
      case 'tarot':
        [392, 494, 587, 740, 988].forEach((f, i) => this._tone(f, 'sine', now + i * 0.05, 0.24, 0.24, d, 3600));
        break;
      case 'planet':
        [294, 440, 587, 880, 1175].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.06, 0.28, 0.26, d, 4200));
        break;
      case 'shatter':
        this._noise(now, 0.22, 0.32, 3200);
        this._tone(1800, 'triangle', now, 0.14, 0.2, d, 5000, 420);
        break;
      case 'debuff':
        this._tone(160, 'sawtooth', now, 0.1, 0.16, d, 650, 110);
        break;
      case 'score_total':
        this._tone(262, 'triangle', now, 0.2, 0.3, d);
        this._tone(392, 'triangle', now + 0.05, 0.24, 0.3, d);
        this._tone(523, 'sine', now + 0.1, 0.3, 0.32, d);
        break;
      case 'win':
        [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.075, 0.34, 0.3, d));
        break;
      case 'lose':
        [330, 311, 294, 247, 196].forEach((f, i) => this._tone(f, 'sawtooth', now + i * 0.12, 0.28, 0.16, d, 1200));
        break;
      case 'reroll':
        this._noise(now, 0.14, 0.2, 1000);
        this._tone(380, 'triangle', now, 0.1, 0.18, d, 2400, 760);
        break;
      case 'btn':
        this._tone(420, 'triangle', now, 0.04, 0.18, d, 2200, 360);
        break;
    }
  }
}
