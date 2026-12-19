// Pure Web Audio API pastoral 16-bit BGM & SFX synthesizer (zero external files)
const NOTE_FREQ = {};
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (let oct = 2; oct <= 7; oct++) {
  NAMES.forEach((n, i) => {
    const midi = (oct + 1) * 12 + i;
    NOTE_FREQ[n + oct] = 440 * Math.pow(2, (midi - 69) / 12);
  });
}

// Gentle original FoMT-inspired looping melodies
const TRACKS = {
  spring: {
    tempo: 122,
    wave: 'triangle',
    melody: [
      ['E5',1],['G5',1],['A5',2],['G5',1],['E5',1],['D5',2],
      ['C5',1],['D5',1],['E5',1],['G5',1],['E5',4],
      ['F5',1],['A5',1],['G5',2],['E5',1],['C5',1],['D5',2],
      ['E5',1],['D5',1],['C5',2],['C5',2],[null,2],
      ['G5',1],['A5',1],['C6',2],['A5',1],['G5',1],['E5',2],
      ['F5',1],['G5',1],['A5',2],['G5',4],
      ['E5',1],['F5',1],['G5',1],['A5',1],['G5',2],['E5',1],['D5',1],
      ['C5',4],[null,4],
    ],
    bass: ['C3','G3','F3','G3','A3','E3','F3','G3'],
  },
  summer: {
    tempo: 132,
    wave: 'square',
    melody: [
      ['G5',1],['G5',1],['A5',1],['B5',1],['D6',2],['B5',2],
      ['A5',1],['G5',1],['E5',2],['G5',4],
      ['C6',1],['B5',1],['A5',2],['B5',1],['A5',1],['G5',2],
      ['E5',1],['G5',1],['A5',2],['A5',2],[null,2],
      ['D6',1],['B5',1],['G5',2],['E5',1],['G5',1],['A5',2],
      ['B5',1],['A5',1],['G5',1],['E5',1],['G5',4],
    ],
    bass: ['G3','D3','C3','G3','E3','C3','D3','G3'],
  },
  autumn: {
    tempo: 104,
    wave: 'triangle',
    melody: [
      ['A5',2],['E5',1],['F5',1],['E5',2],['D5',2],
      ['C5',1],['D5',1],['E5',2],['E5',4],
      ['F5',2],['E5',1],['D5',1],['C5',2],['B4',2],
      ['A4',4],[null,4],
      ['C5',1],['E5',1],['G5',2],['F5',1],['E5',1],['D5',2],
      ['E5',2],['D5',1],['C5',1],['B4',4],
      ['A4',1],['C5',1],['E5',1],['F5',1],['E5',2],['D5',2],
      ['A4',4],[null,4],
    ],
    bass: ['A3','E3','F3','C3','D3','E3','A3','E3'],
  },
  winter: {
    tempo: 88,
    wave: 'sine',
    melody: [
      ['E5',2],['B5',2],['A5',2],['G5',2],
      ['F#5',2],['G5',2],['E5',4],
      ['D5',2],['A5',2],['G5',2],['F#5',2],
      ['E5',4],[null,4],
      ['G5',2],['D6',2],['C6',2],['B5',2],
      ['A5',2],['B5',2],['G5',4],
      ['F#5',2],['G5',2],['A5',2],['F#5',2],
      ['E5',4],[null,4],
    ],
    bass: ['E3','B2','D3','A2','G3','D3','C3','B2'],
  },
  indoor: {
    tempo: 108,
    wave: 'triangle',
    melody: [
      ['C5',1],['E5',1],['G5',2],['F5',1],['E5',1],['D5',2],
      ['E5',1],['C5',1],['G4',2],['C5',4],
      ['F5',1],['A5',1],['G5',2],['D5',1],['F5',1],['E5',2],
      ['D5',2],['C5',2],[null,4],
    ],
    bass: ['C3','G3','F3','G3'],
  },
  mine: {
    tempo: 92,
    wave: 'sine',
    melody: [
      ['D4',2],[null,2],['F4',2],[null,2],
      ['A4',2],['G4',2],['F4',4],
      ['C4',2],[null,2],['E4',2],[null,2],
      ['G4',2],['E4',2],['D4',4],
    ],
    bass: ['D2','A2','C2','G2'],
  },
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.currentTrack = null;
    this.timer = null;
    this.step = 0;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.42;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = 0.24;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.65;
    this.sfxGain.connect(this.masterGain);

    if (this.currentTrack) {
      const t = this.currentTrack;
      this.currentTrack = null;
      this.playBGM(t);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  playBGM(trackName) {
    if (this.currentTrack === trackName) return;
    this.currentTrack = trackName;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (!this.ctx || !TRACKS[trackName]) return;
    this.step = 0;
    const tick = () => {
      if (this.currentTrack !== trackName) return;
      const tr = TRACKS[trackName];
      const [note, beats] = tr.melody[this.step % tr.melody.length];
      const beatMs = (60 / tr.tempo) * 500;
      const dur = (beats * beatMs) / 1000;
      const now = this.ctx.currentTime;
      if (note && NOTE_FREQ[note]) {
        this._tone(NOTE_FREQ[note], tr.wave, now, dur * 0.86, tr.wave === 'square' ? 0.14 : 0.34, this.bgmGain);
      }
      if (this.step % 2 === 0 && tr.bass.length) {
        const bn = tr.bass[Math.floor(this.step / 2) % tr.bass.length];
        if (NOTE_FREQ[bn]) {
          this._tone(NOTE_FREQ[bn], 'triangle', now, dur * 1.4, 0.22, this.bgmGain);
        }
      }
      this.step++;
      this.timer = setTimeout(tick, beats * beatMs);
    };
    tick();
  }

  _tone(freq, type, start, dur, vol, dest, freqEnd = null) {
    if (!this.ctx || !dest) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'square' ? 1600 : 3200;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur);
    }
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  sfx(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const d = this.sfxGain;
    switch (name) {
      case 'hoe':
        this._tone(180, 'triangle', now, 0.09, 0.5, d, 75);
        this._tone(120, 'square', now + 0.02, 0.06, 0.12, d, 60);
        break;
      case 'water':
        this._tone(520, 'sine', now, 0.08, 0.28, d, 920);
        this._tone(740, 'sine', now + 0.05, 0.11, 0.24, d, 1180);
        this._tone(620, 'triangle', now + 0.1, 0.09, 0.2, d, 420);
        break;
      case 'seed':
        [520, 660, 780].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.04, 0.07, 0.22, d, f + 90));
        break;
      case 'chop':
        this._tone(210, 'square', now, 0.06, 0.2, d, 85);
        this._tone(130, 'triangle', now + 0.03, 0.09, 0.4, d, 55);
        break;
      case 'hammer':
        this._tone(440, 'square', now, 0.07, 0.22, d, 140);
        this._tone(880, 'triangle', now + 0.02, 0.11, 0.18, d, 300);
        break;
      case 'sickle':
        this._tone(680, 'triangle', now, 0.08, 0.25, d, 260);
        break;
      case 'pickup':
        this._tone(440, 'triangle', now, 0.07, 0.3, d, 680);
        break;
      case 'ship':
        this._tone(360, 'triangle', now, 0.07, 0.3, d, 520);
        this._tone(640, 'triangle', now + 0.06, 0.1, 0.28, d, 840);
        break;
      case 'coin':
        this._tone(988, 'square', now, 0.08, 0.18, d);
        this._tone(1319, 'square', now + 0.07, 0.18, 0.18, d);
        break;
      case 'heart':
        [587, 740, 880, 1175].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.06, 0.14, 0.3, d));
        break;
      case 'goddess':
        [523, 659, 784, 1046, 1319, 1568].forEach((f, i) => this._tone(f, 'sine', now + i * 0.07, 0.25, 0.32, d));
        break;
      case 'charge':
        this._tone(520, 'sine', now, 0.12, 0.26, d, 880);
        break;
      case 'charge_max':
        this._tone(780, 'triangle', now, 0.14, 0.32, d, 1320);
        break;
      case 'chicken':
        this._tone(680, 'square', now, 0.06, 0.14, d, 920);
        this._tone(860, 'square', now + 0.08, 0.08, 0.14, d, 540);
        break;
      case 'cow':
        this._tone(150, 'sawtooth', now, 0.38, 0.16, d, 110);
        break;
      case 'sheep':
        this._tone(360, 'triangle', now, 0.22, 0.24, d, 310);
        break;
      case 'dog':
        this._tone(340, 'square', now, 0.07, 0.14, d, 520);
        this._tone(420, 'square', now + 0.09, 0.06, 0.12, d, 280);
        break;
      case 'dog_angry':
        // Startled sharp yelp followed by furious double bark!
        this._tone(640, 'sawtooth', now, 0.08, 0.18, d, 940);
        this._tone(440, 'square', now + 0.09, 0.09, 0.18, d, 250);
        this._tone(490, 'square', now + 0.20, 0.10, 0.18, d, 210);
        break;
      case 'bell':
        this._tone(1175, 'sine', now, 0.22, 0.3, d);
        this._tone(1760, 'sine', now + 0.04, 0.2, 0.2, d);
        break;
      case 'door':
        this._tone(240, 'triangle', now, 0.1, 0.22, d, 320);
        break;
      case 'blip':
        this._tone(520 + Math.random() * 140, 'triangle', now, 0.03, 0.12, d);
        break;
      case 'menu':
        this._tone(620, 'triangle', now, 0.05, 0.2, d, 760);
        break;
      case 'error':
        this._tone(200, 'square', now, 0.1, 0.18, d, 140);
        break;
      case 'eat':
        [340, 420, 500].forEach((f, i) => this._tone(f, 'triangle', now + i * 0.06, 0.06, 0.22, d));
        break;
      case 'bite':
        this._tone(880, 'square', now, 0.07, 0.24, d, 1200);
        this._tone(1180, 'square', now + 0.08, 0.1, 0.24, d, 1500);
        break;
      case 'rooster':
        this._tone(620, 'square', now, 0.1, 0.15, d, 880);
        this._tone(820, 'square', now + 0.12, 0.08, 0.15, d, 720);
        this._tone(960, 'square', now + 0.22, 0.26, 0.16, d, 640);
        break;
    }
  }
}
