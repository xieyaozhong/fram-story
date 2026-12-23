// Unlight Gothic WebAudio Engine — Baroque Harpsichord & Cello Duel BGM + Tactile Card/Dice/Skill SFX

const NOTE_FREQ = {
  A2: 110.0, Bb2: 116.54, B2: 123.47, C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65,
  A3: 220.0, Bb3: 233.08, B3: 246.94, C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.30,
  A4: 440.0, Bb4: 466.16, B4: 493.88, C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

// Classic Gothic D-minor baroque harpsichord + cello loop (evokes Unlight's dramatic duel atmosphere!)
const MELODY = [
  'D5', 'A4', 'F4', 'A4', 'D5', 'F5', 'E5', 'D5',
  'Cs5', 'A4', 'E4', 'A4', 'Cs5', 'E5', 'D5', 'Cs5',
  'Bb4', 'F4', 'D4', 'F4', 'Bb4', 'D5', 'C5', 'Bb4',
  'A4', 'G4', 'F4', 'E4', 'F4', 'A4', 'G4', 'E4',
];
const BASS = [
  'D3', null, 'A2', null, 'D3', null, 'F3', null,
  'A2', null, 'E3', null, 'A2', null, 'Cs3', null,
  'Bb2', null, 'F3', null, 'G3', null, 'Bb2', null,
  'A2', null, 'E3', null, 'A2', null, 'Cs3', null,
];

export class UnlightAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.step = 0;
    this.playing = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  startBGM() {
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const m = MELODY[this.step % MELODY.length];
      const b = BASS[this.step % BASS.length];
      if (m && NOTE_FREQ[m]) this._harpsichord(NOTE_FREQ[m], 0.22, 0.045);
      if (b && NOTE_FREQ[b]) this._cello(NOTE_FREQ[b], 0.44, 0.06);
      this.step++;
    }, 235);
  }

  stopBGM() {
    this.playing = false;
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }

  _harpsichord(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const filt = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(2200, t);
    filt.frequency.exponentialRampToValueAtTime(600, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filt); osc2.connect(filt); filt.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc2.start(t); osc.stop(t + dur + 0.02); osc2.stop(t + dur + 0.02);
  }

  _cello(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const filt = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(520, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filt); filt.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  _tone(freq, endFreq, dur, type = 'triangle', vol = 0.09, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  _noise(dur, vol = 0.08, delay = 0, hp = 800) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(hp, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.ctx.destination);
    src.start(t);
  }

  sfx(name) {
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'card_draw':
        this._noise(0.08, 0.07, 0, 2200);
        this._tone(440, 620, 0.06, 'sine', 0.04);
        break;
      case 'card_place':
        this._noise(0.07, 0.09, 0, 900);
        this._tone(240, 140, 0.07, 'triangle', 0.08);
        break;
      case 'card_flip':
        this._tone(520, 880, 0.07, 'triangle', 0.06);
        this._noise(0.05, 0.05, 0.02, 2600);
        break;
      case 'move_clash':
        this._tone(280, 420, 0.14, 'sawtooth', 0.06);
        this._tone(420, 560, 0.14, 'triangle', 0.06, 0.08);
        break;
      case 'skill_cutin':
        // Iconic dramatic gothic bell + rising chord!
        this._tone(587.33, 587.33, 0.45, 'triangle', 0.11, 0);
        this._tone(880, 880, 0.48, 'sine', 0.09, 0.04);
        this._tone(1174.66, 1174.66, 0.55, 'triangle', 0.08, 0.09);
        this._noise(0.18, 0.09, 0, 1600);
        break;
      case 'dice_roll':
        for (let i = 0; i < 6; i++) {
          this._noise(0.04, 0.07, i * 0.055, 1400 + i * 260);
          this._tone(320 + Math.random() * 240, 180, 0.035, 'square', 0.03, i * 0.055);
        }
        break;
      case 'dice_hit':
        this._noise(0.16, 0.15, 0, 1100);
        this._tone(480, 95, 0.18, 'sawtooth', 0.11);
        this._tone(160, 60, 0.22, 'triangle', 0.12);
        break;
      case 'dice_block':
        this._tone(920, 1280, 0.12, 'triangle', 0.08);
        this._tone(680, 520, 0.14, 'sine', 0.07, 0.03);
        break;
      case 'heal':
        this._tone(523.25, 659.25, 0.16, 'sine', 0.07, 0);
        this._tone(659.25, 783.99, 0.20, 'sine', 0.07, 0.08);
        this._tone(1046.5, 1046.5, 0.28, 'triangle', 0.06, 0.16);
        break;
      case 'debuff':
        this._tone(310, 140, 0.24, 'sawtooth', 0.07);
        break;
      case 'char_ko':
        this._noise(0.32, 0.16, 0, 650);
        this._tone(240, 55, 0.42, 'sawtooth', 0.12);
        break;
      case 'victory':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => this._tone(f, f, 0.36, 'triangle', 0.09, i * 0.1));
        break;
      case 'defeat':
        [392, 349.23, 311.13, 261.63].forEach((f, i) => this._tone(f, f * 0.96, 0.36, 'sawtooth', 0.07, i * 0.14));
        break;
    }
  }
}
