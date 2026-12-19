// 1990s Arcade FM-Style Shmup BGM & Punchy Explosion/Weapon SFX Engine (Web Audio API)

const N = {
  E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, As2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51,
};

// High-energy 1990s Seibu-style heroic rock-techno BGM patterns ([lead, pad/harm, bass, drum])
const TRACKS = {
  stage1: {
    bpm: 148,
    steps: [
      ['E5','B4','E2','K'], [0,0,'E3','H'], ['G5','D5','E2','H'], ['A5','E5','E3','H'],
      ['B5','Fs5','E2','S'], [0,0,'E3','H'], ['A5','E5','E2','K'], ['G5','D5','E3','H'],
      ['Fs5','D5','D2','K'], [0,0,'D3','H'], ['G5','D5','D2','H'], ['A5','E5','D3','H'],
      ['B5','Fs5','B2','S'], ['A5','E5','B2','H'], ['G5','D5','B2','K'], ['Fs5','D5','B2','H'],
      ['E5','C5','C2','K'], [0,0,'C3','H'], ['G5','E5','C2','H'], ['C6','G5','C3','H'],
      ['B5','G5','G2','S'], [0,0,'G3','H'], ['A5','E5','G2','K'], ['G5','D5','G3','H'],
      ['Fs5','D5','A2','K'], ['G5','D5','A2','H'], ['A5','E5','A2','H'], ['B5','Fs5','B2','S'],
      ['B5','Fs5','B2','K'], [0,0,'B2','H'], ['Fs5','B4','B2','S'], [0,0,'B2','H'],
      // Heroic chorus lift!
      ['E5','G4','E2','K'], ['E5','G4','E3','H'], ['G5','B4','E2','K'], ['B5','E5','E3','H'],
      ['D6','G5','G2','S'], ['C6','G5','G3','H'], ['B5','G5','G2','K'], ['A5','E5','G3','H'],
      ['G5','C5','C2','K'], ['A5','E5','C3','H'], ['B5','G5','C2','H'], ['C6','G5','C3','H'],
      ['B5','Fs5','D2','S'], [0,0,'D3','H'], ['A5','D5','D2','K'], ['Fs5','D5','D3','H'],
      ['G5','B4','E2','K'], [0,0,'E3','H'], ['Fs5','B4','D2','H'], ['E5','G4','C2','H'],
      ['D5','G4','B2','S'], ['E5','G4','B2','H'], ['Fs5','A4','B2','K'], ['G5','B4','B2','H'],
      ['A5','C5','A2','K'], ['B5','D5','B2','H'], ['C6','E5','C3','S'], ['B5','Ds5','B2','S'],
      ['E5','B4','E2','K'], [0,0,'E2','H'], [0,0,'E2','S'], ['B4','Fs4','B2','H'],
    ],
  },
  stage2: {
    bpm: 156,
    steps: [
      ['A5','E5','A2','K'], [0,0,'A3','H'], ['C6','G5','A2','H'], ['B5','G5','A3','H'],
      ['A5','E5','F2','S'], ['G5','D5','F3','H'], ['E5','C5','F2','K'], ['G5','D5','F3','H'],
      ['A5','E5','G2','K'], [0,0,'G3','H'], ['B5','G5','G2','H'], ['D6','A5','G3','H'],
      ['C6','G5','C3','S'], ['B5','G5','G2','H'], ['A5','E5','E2','K'], ['G5','D5','E2','H'],
      ['F5','C5','F2','K'], ['G5','D5','F3','H'], ['A5','E5','F2','H'], ['C6','G5','F3','H'],
      ['B5','G5','G2','S'], [0,0,'G3','H'], ['A5','E5','G2','K'], ['G5','D5','G3','H'],
      ['E5','B4','E2','K'], ['Fs5','B4','E3','H'], ['Gs5','E5','E2','S'], ['B5','Gs5','E3','H'],
      ['A5','E5','A2','K'], [0,0,'A2','H'], ['E5','C5','E2','S'], [0,0,'E2','H'],
    ],
  },
  stage3: {
    bpm: 162,
    steps: [
      ['D5','A4','D2','K'], ['D5','A4','D3','H'], ['F5','C5','D2','H'], ['G5','D5','D3','K'],
      ['A5','E5','As2','S'], [0,0,'As2','H'], ['G5','D5','C3','K'], ['F5','C5','C3','H'],
      ['E5','C5','A2','K'], ['F5','C5','A2','H'], ['G5','D5','A2','H'], ['A5','E5','A2','K'],
      ['G5','D5','G2','S'], ['F5','C5','G2','H'], ['E5','C5','A2','K'], ['Cs5','A4','A2','H'],
      ['D5','A4','D2','K'], ['F5','C5','D3','H'], ['A5','E5','D2','H'], ['D6','A5','D3','K'],
      ['C6','G5','C3','S'], ['As5','F5','As2','H'], ['A5','E5','A2','K'], ['G5','D5','G2','H'],
      ['F5','C5','F2','K'], ['G5','D5','G2','H'], ['A5','E5','A2','S'], ['As5','F5','As2','S'],
      ['A5','E5','A2','K'], [0,0,'A2','H'], ['A5','Cs5','A2','S'], ['G5','Cs5','A2','H'],
    ],
  },
  boss: {
    bpm: 178,
    steps: [
      ['E5','B4','E2','K'], ['F5','C5','E2','H'], ['E5','B4','E2','K'], ['Ds5','B4','E2','H'],
      ['E5','B4','E2','S'], ['G5','D5','E2','H'], ['Fs5','Cs5','E2','K'], ['E5','B4','E2','H'],
      ['F5','C5','F2','K'], ['Fs5','Cs5','F2','H'], ['F5','C5','F2','K'], ['E5','B4','F2','H'],
      ['F5','C5','F2','S'], ['Gs5','Ds5','F2','H'], ['G5','D5','G2','K'], ['F5','C5','F2','H'],
      ['A5','E5','A2','K'], ['As5','F5','A2','H'], ['A5','E5','A2','K'], ['G5','D5','G2','H'],
      ['Fs5','Cs5','Fs2','S'], ['G5','D5','G2','H'], ['A5','E5','A2','K'], ['B5','Fs5','B2','H'],
      ['C6','G5','C3','K'], ['B5','Fs5','B2','H'], ['As5','F5','As2','S'], ['A5','E5','A2','S'],
      ['G5','D5','G2','K'], ['Fs5','Cs5','Fs2','H'], ['F5','C5','F2','S'], ['Ds5','B4','B2','S'],
    ],
  },
};

export class RaidenAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.noiseBuf = null;
    this.muted = false;
    this.paused = false;
    this.track = null;
    this.timer = null;
    this.stepIdx = 0;
    this.lastShotAt = 0;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.44;
      this.master.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.34;
      this.bgmGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.master);

      const len = Math.floor(this.ctx.sampleRate * 0.9);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.44, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setPaused(p) { this.paused = p; }

  _tone(freq, type, start, dur, vol, dest, endFreq = null) {
    if (!this.ctx || !freq) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g);
    g.connect(dest);
    o.start(start);
    o.stop(start + dur + 0.01);
  }

  _noise(start, dur, vol, hz, dest, q = 1.0) {
    if (!this.ctx || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(hz, start);
    flt.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  playBGM(name) {
    if (this.track === name && this.timer) return;
    this.stopBGM();
    if (!name || !TRACKS[name]) return;
    this.track = name;
    this.stepIdx = 0;
    const tr = TRACKS[name];
    const stepMs = (60000 / tr.bpm) / 4; // 16th-note driving arcade grid

    const tick = () => {
      if (this.muted || this.paused || !this.ctx || this.ctx.state !== 'running') return;
      const st = tr.steps[this.stepIdx % tr.steps.length];
      this.stepIdx++;
      const now = this.ctx.currentTime + 0.008;
      const dur = (stepMs / 1000) * 1.15;
      if (st[0] && N[st[0]]) this._tone(N[st[0]], 'sawtooth', now, dur, 0.16, this.bgmGain);
      if (st[1] && N[st[1]]) this._tone(N[st[1]], 'square', now, dur * 0.9, 0.09, this.bgmGain);
      if (st[2] && N[st[2]]) this._tone(N[st[2]], 'triangle', now, dur * 1.05, 0.34, this.bgmGain);
      if (st[3] === 'K') this._tone(135, 'sine', now, 0.075, 0.42, this.bgmGain, 38);
      else if (st[3] === 'S') {
        this._noise(now, 0.08, 0.22, 2600, this.bgmGain);
        this._tone(190, 'triangle', now, 0.05, 0.2, this.bgmGain, 95);
      } else if (st[3] === 'H') {
        this._noise(now, 0.025, 0.07, 6500, this.bgmGain);
      }
    };
    tick();
    this.timer = setInterval(tick, stepMs);
  }

  stopBGM() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.track = null;
  }

  sfx(id) {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime + 0.004;
    const d = this.sfxGain;

    if (id === 'vulcan' || id === 'laser' || id === 'plasma') {
      if (now - this.lastShotAt < 0.055) return;
      this.lastShotAt = now;
    }

    switch (id) {
      case 'vulcan':
        this._tone(680, 'square', now, 0.045, 0.11, d, 210);
        this._noise(now, 0.03, 0.06, 2400, d);
        break;
      case 'laser':
        this._tone(1180, 'sawtooth', now, 0.06, 0.11, d, 480);
        break;
      case 'plasma':
        this._tone(520, 'sawtooth', now, 0.065, 0.11, d, 840);
        break;
      case 'missile':
        this._noise(now, 0.09, 0.09, 1400, d);
        break;
      case 'hit':
        this._tone(240, 'square', now, 0.035, 0.10, d, 120);
        break;
      case 'boom_small':
        this._noise(now, 0.18, 0.28, 950, d);
        this._tone(130, 'sawtooth', now, 0.14, 0.20, d, 38);
        break;
      case 'boom_big':
        this._noise(now, 0.48, 0.42, 620, d);
        this._tone(105, 'sawtooth', now, 0.40, 0.28, d, 26);
        this._tone(180, 'triangle', now + 0.04, 0.30, 0.24, d, 42);
        break;
      case 'bomb':
        // Iconic Raiden nuclear warhead launch + thunderous shockwave!
        this._tone(720, 'sawtooth', now, 0.16, 0.18, d, 190);
        this._noise(now + 0.14, 0.85, 0.58, 520, d);
        this._tone(92, 'sawtooth', now + 0.14, 0.72, 0.36, d, 24);
        break;
      case 'powerup':
        ['C5','E5','G5','C6'].forEach((k, i) => this._tone(N[k], 'square', now + i * 0.055, 0.09, 0.20, d));
        break;
      case 'medal':
        this._tone(N.A5, 'square', now, 0.06, 0.18, d);
        this._tone(N.E6, 'square', now + 0.055, 0.16, 0.18, d);
        break;
      case '1up':
        ['E5','G5','C6','D6','E6'].forEach((k, i) => this._tone(N[k], 'square', now + i * 0.075, 0.11, 0.22, d));
        break;
      case 'warning':
        for (let i = 0; i < 3; i++) {
          this._tone(440, 'sawtooth', now + i * 0.36, 0.22, 0.24, d, 680);
        }
        break;
      case 'stage_clear': {
        const seq = ['E5','G5','B5','E6','D6','E6'];
        seq.forEach((k, i) => {
          const t = i * 0.13;
          const dur = i === seq.length - 1 ? 0.55 : 0.12;
          this._tone(N[k], 'sawtooth', now + t, dur, 0.20, d);
          this._tone(N[k] * 0.5, 'triangle', now + t, dur, 0.22, d);
        });
        break;
      }
      case 'player_die':
        this._noise(now, 0.58, 0.45, 780, d);
        this._tone(210, 'sawtooth', now, 0.48, 0.28, d, 32);
        break;
    }
  }
}
