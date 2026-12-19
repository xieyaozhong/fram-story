// Authentic NES 2A03-style 8-bit Chiptune Music & SFX Synthesizer (Web Audio API)
// Emulates 2 Pulse channels + Triangle bass + Noise percussion — zero external audio files required!

const NOTE_HZ = {
  C2: 65.41, Cs2: 69.30, D2: 73.42, Ds2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, As2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98,
};

// Classic 8-bit platformer tribute themes (each step = 1/16th note, [lead, harm, bass, drum])
const TRACKS = {
  overworld: {
    bpm: 185,
    steps: [
      // Intro riff (8 steps)
      ['E5','Fs4','D3','K'], ['E5','Fs4','D3',0], [0,0,0,'H'], ['E5','Fs4','D3','S'],
      [0,0,0,0], ['C5','E4','D3','K'], ['E5','Fs4','D3',0], [0,0,0,'H'],
      ['G5','B4','G3','K'], [0,0,0,0], [0,0,0,'S'], [0,0,0,0],
      ['G4','B3','G2','K'], [0,0,0,0], [0,0,0,'H'], [0,0,0,0],
      // Main bright bouncy ragtime A-phrase
      ['C5','E4','G2','K'], [0,0,0,0], [0,0,0,'H'], ['G4','C4','E2','S'],
      [0,0,0,0], [0,0,0,'H'], ['E4','G3','C2','K'], [0,0,0,0],
      [0,0,0,'H'], ['A4','C4','F2','S'], [0,0,0,0], ['B4','D4','G2','K'],
      [0,0,0,'H'], ['As4','Cs4','Fs2',0], ['A4','C4','F2','S'], [0,0,0,0],
      ['G4','C4','E2','K'], ['E5','G4','C3',0], ['G5','B4','E3','H'], ['A5','C5','F3','S'],
      [0,0,0,0], ['F5','A4','D3','K'], ['G5','B4','E3','H'], [0,0,0,0],
      ['E5','G4','C3','S'], [0,0,0,0], ['C5','E4','A2','K'], ['D5','F4','B2','H'],
      ['B4','D4','G2','S'], [0,0,0,0], [0,0,0,'H'], [0,0,0,0],
      // B-phrase playful syncopation
      [0,0,'C3','K'], [0,0,0,0], ['G5','E5','E3','H'], ['Fs5','Ds5','G3','S'],
      ['F5','D5','C3',0], ['Ds5','B4','F3','H'], [0,0,0,0], ['E5','C5','C3','K'],
      [0,0,0,'H'], ['Gs4','E4','G2','S'], ['A4','F4','A2',0], ['C5','A4','C3','H'],
      [0,0,0,0], ['A4','F4','F2','K'], ['C5','A4','A2','H'], ['D5','B4','B2','S'],
      [0,0,'C3','K'], [0,0,0,0], ['G5','E5','E3','H'], ['Fs5','Ds5','G3','S'],
      ['F5','D5','C3',0], ['Ds5','B4','F3','H'], [0,0,0,0], ['E5','C5','C3','K'],
      [0,0,0,'H'], ['C6','G5','G3','S'], [0,0,0,0], ['C6','G5','G3','K'],
      ['C6','G5','G3','H'], [0,0,0,0], [0,0,0,'S'], [0,0,0,0],
      // Turnaround resolving cadence
      [0,0,'Gs2','K'], [0,0,0,0], ['Ds5','C5','Ds3','H'], [0,0,0,'S'],
      [0,0,'As2','K'], ['D5','As4','D3',0], [0,0,0,'H'], [0,0,0,'S'],
      ['C5','G4','C3','K'], [0,0,0,0], [0,0,'G2','H'], [0,0,0,'S'],
      [0,0,'C2','K'], [0,0,0,0], [0,0,0,'H'], [0,0,0,0],
    ],
  },
  underground: {
    bpm: 170,
    steps: [
      ['C4',0,'C2',0], ['C5',0,'C3',0], ['A3',0,'A2',0], ['A4',0,'A3',0],
      ['As3',0,'As2',0], ['As4',0,'As3',0], [0,0,0,0], [0,0,0,0],
      [0,0,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0],
      ['C4',0,'C2',0], ['C5',0,'C3',0], ['A3',0,'A2',0], ['A4',0,'A3',0],
      ['As3',0,'As2',0], ['As4',0,'As3',0], [0,0,0,0], [0,0,0,0],
      [0,0,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0],
      ['F3',0,'F2',0], ['F4',0,'F3',0], ['D3',0,'D2',0], ['D4',0,'D3',0],
      ['Ds3',0,'Ds2',0], ['Ds4',0,'Ds3',0], [0,0,0,0], [0,0,0,0],
      [0,0,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0],
      ['F3',0,'F2',0], ['F4',0,'F3',0], ['D3',0,'D2',0], ['D4',0,'D3',0],
      ['Ds3',0,'Ds2',0], ['Ds4',0,'Ds3',0], [0,0,0,0], ['Ds4',0,'Ds2',0],
      ['D4',0,'D2',0], ['Cs4',0,'Cs2',0], ['C4',0,'C2',0], [0,0,0,0],
      ['Ds4',0,'Ds2',0], [0,0,0,0], ['D4',0,'D2',0], [0,0,0,0],
      ['Gs3',0,'Gs2',0], [0,0,0,0], ['G3',0,'G2',0], [0,0,0,0],
      ['Cs4',0,'Cs2',0], [0,0,0,0], ['C4',0,'C2',0], ['Fs4',0,'Fs2',0],
      ['F4',0,'F2',0], ['E4',0,'E2',0], ['As4',0,'As2',0], ['A4',0,'A2',0],
    ],
  },
  castle: {
    bpm: 195,
    steps: [
      ['D4','As3','G2','K'], ['Cs4','A3',0,0], ['D4','As3','G2','H'], ['Cs4','A3',0,0],
      ['D4','As3','G2','S'], ['F4','D4',0,0], ['D4','As3','G2','H'], ['As3','G3',0,0],
      ['Ds4','B3','Gs2','K'], ['D4','As3',0,0], ['Ds4','B3','Gs2','H'], ['D4','As3',0,0],
      ['Ds4','B3','Gs2','S'], ['Fs4','Ds4',0,0], ['Ds4','B3','Gs2','H'], ['B3','Gs3',0,0],
      ['E4','C4','A2','K'], ['Ds4','B3',0,0], ['E4','C4','A2','H'], ['Ds4','B3',0,0],
      ['E4','C4','A2','S'], ['G4','E4',0,0], ['E4','C4','A2','H'], ['C4','A3',0,0],
      ['Ds4','B3','Gs2','K'], ['D4','As3',0,0], ['Cs4','A3','G2','H'], ['C4','Gs3',0,0],
      ['B3','G3','G2','S'], ['C4','Gs3',0,0], ['Cs4','A3','G2','H'], ['D4','As3',0,0],
    ],
  },
  starman: {
    bpm: 235,
    steps: [
      ['C5','G4','F2','K'], ['C5','G4','F3',0], ['C5','G4','F2','S'], ['D5','A4','F3','H'],
      ['C5','G4','F2','K'], [0,0,'C3',0], ['C5','G4','F2','S'], ['D5','A4','F3','H'],
      ['C5','G4','F2','K'], ['C5','G4','C3',0], ['D5','A4','F2','S'], ['C5','G4','F3','H'],
      ['B4','F4','E2','K'], ['B4','F4','E3',0], ['B4','F4','E2','S'], ['C5','G4','E3','H'],
      ['B4','F4','E2','K'], [0,0,'B2',0], ['B4','F4','E2','S'], ['C5','G4','E3','H'],
      ['B4','F4','E2','K'], ['B4','F4','B2',0], ['C5','G4','E2','S'], ['B4','F4','E3','H'],
    ],
  },
};

export class NesAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.noiseBuf = null;
    this.muted = false;
    this.trackName = null;
    this.hurry = false;
    this.stepIdx = 0;
    this.timer = null;
    this.paused = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.38;
      this.bgmGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.master);

      // Build crunchy 8-bit white noise buffer
      const len = Math.floor(this.ctx.sampleRate * 0.6);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      let lfsr = 0x7fff;
      for (let i = 0; i < len; i++) {
        if (i % 3 === 0) {
          const bit = ((lfsr >> 0) ^ (lfsr >> 1)) & 1;
          lfsr = (lfsr >> 1) | (bit << 14);
        }
        ch[i] = (lfsr & 1) ? 0.75 : -0.75;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _osc(freq, type, start, dur, vol, dest, endFreq = null) {
    if (!this.ctx || !freq) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + dur);
    }
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.006);
    g.gain.setValueAtTime(vol * 0.85, Math.max(start + 0.008, start + dur - 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g);
    g.connect(dest);
    o.start(start);
    o.stop(start + dur + 0.01);
  }

  _noise(start, dur, vol, filterHz, dest) {
    if (!this.ctx || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterHz, start);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(start);
    src.stop(start + dur + 0.01);
  }

  playBGM(name, hurry = false) {
    if (this.trackName === name && this.hurry === hurry && this.timer) return;
    this.stopBGM();
    if (!name || !TRACKS[name]) return;
    this.trackName = name;
    this.hurry = hurry;
    this.stepIdx = 0;
    this._scheduleLoop();
  }

  setHurry(hurry) {
    if (this.hurry === hurry) return;
    this.hurry = hurry;
    if (this.trackName) {
      const cur = this.trackName;
      const idx = this.stepIdx;
      this.stopBGM();
      this.trackName = cur;
      this.stepIdx = idx;
      this._scheduleLoop();
    }
  }

  setPaused(p) {
    this.paused = p;
  }

  stopBGM() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.trackName = null;
  }

  _scheduleLoop() {
    const tr = TRACKS[this.trackName];
    if (!tr) return;
    const bpm = tr.bpm * (this.hurry ? 1.32 : 1.0);
    const stepMs = (60000 / bpm) / 2; // 8th-note grid

    const tick = () => {
      if (this.muted || this.paused || !this.ctx || this.ctx.state !== 'running') return;
      const st = tr.steps[this.stepIdx % tr.steps.length];
      this.stepIdx++;
      const now = this.ctx.currentTime + 0.01;
      const dur = (stepMs / 1000) * 0.88;
      if (st[0] && NOTE_HZ[st[0]]) this._osc(NOTE_HZ[st[0]], 'square', now, dur, 0.22, this.bgmGain);
      if (st[1] && NOTE_HZ[st[1]]) this._osc(NOTE_HZ[st[1]], 'square', now, dur * 0.85, 0.13, this.bgmGain);
      if (st[2] && NOTE_HZ[st[2]]) this._osc(NOTE_HZ[st[2]], 'triangle', now, dur * 1.05, 0.36, this.bgmGain);
      if (st[3] === 'K') this._osc(125, 'triangle', now, 0.06, 0.35, this.bgmGain, 45);
      else if (st[3] === 'S') this._noise(now, 0.07, 0.18, 1600, this.bgmGain);
      else if (st[3] === 'H') this._noise(now, 0.03, 0.08, 4800, this.bgmGain);
    };

    tick();
    this.timer = setInterval(tick, stepMs);
  }

  sfx(id) {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime + 0.005;
    const d = this.sfxGain;
    switch (id) {
      case 'jump_small':
        this._osc(240, 'square', now, 0.16, 0.22, d, 680);
        break;
      case 'jump_big':
        this._osc(175, 'square', now, 0.19, 0.24, d, 520);
        break;
      case 'coin':
        this._osc(NOTE_HZ.B5, 'square', now, 0.075, 0.22, d);
        this._osc(NOTE_HZ.E6, 'square', now + 0.075, 0.28, 0.22, d);
        break;
      case 'bump':
        this._osc(150, 'triangle', now, 0.09, 0.42, d, 65);
        this._osc(110, 'square', now, 0.06, 0.14, d, 55);
        break;
      case 'break_brick':
        this._noise(now, 0.16, 0.35, 900, d);
        this._osc(180, 'square', now, 0.07, 0.2, d, 70);
        this._osc(140, 'square', now + 0.06, 0.08, 0.16, d, 50);
        break;
      case 'powerup_appear':
        ['C4','E4','G4','C5','E5','G5'].forEach((n, i) =>
          this._osc(NOTE_HZ[n], 'square', now + i * 0.055, 0.07, 0.18, d));
        break;
      case 'powerup':
        ['C4','G4','C5','E5','G5','C6','G5','E5','G5','C6'].forEach((n, i) =>
          this._osc(NOTE_HZ[n], 'square', now + i * 0.052, 0.065, 0.22, d));
        break;
      case '1up':
        ['E5','G5','E6','C6','D6','G6'].forEach((n, i) =>
          this._osc(NOTE_HZ[n] || 1568, 'square', now + i * 0.085, 0.10, 0.24, d));
        break;
      case 'fireball':
        this._osc(780, 'square', now, 0.07, 0.20, d, 210);
        break;
      case 'stomp':
        this._osc(360, 'square', now, 0.055, 0.22, d, 140);
        this._osc(520, 'triangle', now + 0.045, 0.07, 0.28, d, 780);
        break;
      case 'kick':
        this._osc(220, 'square', now, 0.08, 0.24, d, 640);
        this._noise(now, 0.05, 0.22, 1800, d);
        break;
      case 'pipe':
      case 'shrink':
        for (let i = 0; i < 3; i++) {
          this._osc(520 - i * 45, 'square', now + i * 0.12, 0.10, 0.22, d, 130);
        }
        break;
      case 'flagpole':
        for (let i = 0; i < 12; i++) {
          this._osc(780 - i * 38, 'square', now + i * 0.06, 0.065, 0.18, d);
        }
        break;
      case 'stage_clear': {
        const seq = [
          ['G4',0.00],['C5',0.10],['E5',0.20],['G5',0.30],['C6',0.42],['E6',0.54],['G5',0.72],['E5',0.88],
          ['Gs4',1.06],['C5',1.16],['Ds5',1.26],['Gs5',1.36],['C6',1.48],['Ds6',1.60],['Gs5',1.78],['Ds5',1.94],
          ['As4',2.12],['D5',2.22],['F5',2.32],['As5',2.42],['D6',2.54],['F6',2.66],['G5',2.84],['C6',3.02],
        ];
        seq.forEach(([n, t]) => {
          const hz = NOTE_HZ[n] || (n === 'Ds6' ? 1244.5 : 1046.5);
          this._osc(hz, 'square', now + t, 0.13, 0.22, d);
          this._osc(hz * 0.5, 'triangle', now + t, 0.14, 0.22, d);
        });
        break;
      }
      case 'world_clear': {
        const notes = ['C5','E5','G5','C6','G5','C6','D6','E6','C6'];
        notes.forEach((n, i) => {
          const t = i * 0.14;
          const dur = i === notes.length - 1 ? 0.55 : 0.12;
          this._osc(NOTE_HZ[n], 'square', now + t, dur, 0.24, d);
          this._osc(NOTE_HZ[n] * 0.5, 'triangle', now + t, dur, 0.26, d);
        });
        break;
      }
      case 'bowser_fire':
        this._noise(now, 0.36, 0.34, 420, d);
        this._osc(120, 'sawtooth', now, 0.32, 0.16, d, 60);
        break;
      case 'bridge_collapse':
        this._noise(now, 0.12, 0.32, 650, d);
        this._osc(150, 'square', now, 0.10, 0.20, d, 55);
        break;
      case 'firework':
        this._noise(now, 0.18, 0.30, 1400, d);
        this._osc(480, 'square', now, 0.08, 0.18, d, 110);
        break;
      case 'pause':
        ['E5','C5','E5','C5'].forEach((n, i) =>
          this._osc(NOTE_HZ[n], 'square', now + i * 0.065, 0.06, 0.22, d));
        break;
      case 'hurry':
        ['E5','Ds5','E5','F5','E5','F5','Fs5','G5'].forEach((n, i) =>
          this._osc(NOTE_HZ[n], 'square', now + i * 0.07, 0.065, 0.24, d));
        break;
      case 'die': {
        const seq = [
          ['B4',0.00,0.09],['F5',0.16,0.11],['F5',0.32,0.11],
          ['F5',0.46,0.12],['E5',0.60,0.12],['D5',0.74,0.12],['C5',0.88,0.16],
          ['E4',1.06,0.11],['G4',1.18,0.11],['C4',1.32,0.28],
        ];
        seq.forEach(([n, t, dur]) => this._osc(NOTE_HZ[n], 'square', now + t, dur, 0.24, d));
        break;
      }
    }
  }
}
