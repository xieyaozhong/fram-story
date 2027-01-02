// ============================================================================
// GROW RPG · 成長星球 RPG DX — Symphonic Fantasy JRPG Audio Engine
// Polyphonic harpsichord / flute / harp / brass fantasy chords + warm delay sheen
// + 4 Theme Moods (Meadow Overworld, Dragon Epic, Arcane Star, Demon Festival)
// + Boss Clash / Sword Slash / Level Up / Victory Fanfare SFX!
// ============================================================================

export class GrowRpgAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverbIn = null;
    this.muted = false;
    this.bgmTimer = null;
    this.step = 0;
    this.mood = 'meadow'; // meadow | dragon | arcane | demon | boss
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.40;
      this.master.connect(this.ctx.destination);

      // Warm fantasy hall delay-reverb sheen
      this.reverbIn = this.ctx.createGain();
      this.reverbIn.gain.value = 0.28;
      const d1 = this.ctx.createDelay(0.6); d1.delayTime.value = 0.18;
      const d2 = this.ctx.createDelay(0.6); d2.delayTime.value = 0.31;
      const fb = this.ctx.createGain(); fb.gain.value = 0.24;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      this.reverbIn.connect(d1);
      d1.connect(lp); lp.connect(this.master);
      lp.connect(d2); d2.connect(fb); fb.connect(d1);
      d2.connect(this.master);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgmTimer) this.startBgm();
  }

  setMood(mood) {
    this.mood = mood || 'meadow';
  }

  setMuted(m) {
    this.muted = Boolean(m);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.40, this.ctx.currentTime, 0.04);
    }
  }

  _note(freq, dur, type = 'triangle', vol = 0.16, delay = 0, wet = true, slideTo = null) {
    if (!this.ctx || !this.master || this.muted || !freq) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    if (wet && this.reverbIn) g.connect(this.reverbIn);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  _noise(dur, vol = 0.14, freq = 1400, delay = 0) {
    if (!this.ctx || !this.master || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.4));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(t0);
  }

  startBgm() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    // Classic bright JRPG overworld adventure theme (C Major heroic march)
    const scores = {
      meadow: {
        lead: [523.25, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 523.25, 587.33, 659.25, 783.99, 1046.5, 987.77, 880.00, 783.99, 659.25],
        bass: [130.81, 0, 196.00, 0, 174.61, 0, 130.81, 0, 146.83, 0, 196.00, 0, 164.81, 0, 196.00, 0],
        pad:  [261.63, 329.63, 392.00, 329.63],
        wave: 'triangle',
      },
      dragon: {
        lead: [587.33, 659.25, 739.99, 880.00, 1174.66, 987.77, 880.00, 739.99, 659.25, 739.99, 880.00, 1174.66, 1318.5, 1174.66, 987.77, 880.00],
        bass: [146.83, 146.83, 220.00, 0, 196.00, 0, 146.83, 0, 164.81, 0, 220.00, 0, 196.00, 0, 220.00, 0],
        pad:  [293.66, 369.99, 440.00, 369.99],
        wave: 'sawtooth',
      },
      arcane: {
        lead: [659.25, 783.99, 987.77, 1318.5, 1174.66, 987.77, 783.99, 659.25, 587.33, 739.99, 987.77, 1174.66, 1479.98, 1318.5, 1174.66, 987.77],
        bass: [164.81, 0, 246.94, 0, 146.83, 0, 220.00, 0, 130.81, 0, 196.00, 0, 146.83, 0, 246.94, 0],
        pad:  [329.63, 392.00, 493.88, 392.00],
        wave: 'sine',
      },
      demon: {
        lead: [523.25, 622.25, 698.46, 783.99, 932.33, 783.99, 698.46, 622.25, 587.33, 698.46, 783.99, 1046.5, 932.33, 783.99, 698.46, 523.25],
        bass: [130.81, 0, 196.00, 0, 155.56, 0, 196.00, 0, 174.61, 0, 233.08, 0, 196.00, 0, 130.81, 0],
        pad:  [261.63, 311.13, 392.00, 311.13],
        wave: 'triangle',
      },
    };

    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const sc = scores[this.mood] || scores.meadow;
      const i = this.step % sc.lead.length;
      const n = sc.lead[i];
      const b = sc.bass[i];
      const leadVol = sc.wave === 'sawtooth' ? 0.055 : 0.095;
      this._note(n, 0.28, sc.wave, leadVol, 0, true);
      // Celesta / flute sparkle octave shimmer
      if (i % 2 === 0) this._note(n * 2, 0.16, 'sine', 0.036, 0.03, true);
      if (b) this._note(b, 0.34, 'triangle', 0.09, 0, false);
      if (i % 4 === 0) {
        const p = sc.pad[(i / 4) % sc.pad.length];
        this._note(p, 0.65, 'sine', 0.04, 0, true);
        this._note(p * 1.5, 0.65, 'sine', 0.03, 0.04, true);
      }
      this.step++;
    }, 240);
  }

  sfx(type) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    switch (type) {
      case 'flyin':
        this._note(440, 0.14, 'triangle', 0.14, 0, true, 880);
        break;
      case 'place':
        this._note(392, 0.12, 'triangle', 0.18, 0, true);
        this._note(523.25, 0.18, 'triangle', 0.18, 0.06, true);
        break;
      case 'levelup':
        [523.25, 659.25, 783.99].forEach((f, i) => this._note(f, 0.18, 'triangle', 0.15, i * 0.055, true));
        break;
      case 'max':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          this._note(f, 0.32, 'triangle', 0.16, i * 0.055, true);
          this._note(f * 2, 0.24, 'sine', 0.06, i * 0.055 + 0.02, true);
        });
        break;
      case 'combo':
        [587.33, 739.99, 880.00, 1174.66].forEach((f, i) => this._note(f, 0.22, 'sine', 0.14, i * 0.05, true));
        break;
      case 'hero_action':
        [440, 554.37, 659.25].forEach((f, i) => this._note(f, 0.16, 'triangle', 0.14, i * 0.05, true));
        break;
      case 'boss_clash':
        // Sword clash + dramatic JRPG critical hit!
        this._noise(0.18, 0.26, 2200, 0);
        this._note(880, 0.12, 'sawtooth', 0.15, 0, false, 220);
        this._noise(0.24, 0.28, 900, 0.14);
        [523.25, 659.25, 1046.5].forEach((f, i) => this._note(f, 0.28, 'sawtooth', 0.11, 0.18 + i * 0.05, true));
        break;
      case 'beam':
        this._note(330, 0.55, 'sawtooth', 0.12, 0, true, 1320);
        this._note(660, 0.55, 'triangle', 0.14, 0.04, true, 1760);
        this._noise(0.32, 0.18, 3200, 0.06);
        break;
      case 'transform':
        this._noise(0.35, 0.22, 600, 0);
        [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this._note(f, 0.42, 'triangle', 0.15, i * 0.065, true)
        );
        break;
      case 'mishap':
        this._note(320, 0.18, 'sawtooth', 0.14, 0, false, 140);
        this._note(210, 0.25, 'sawtooth', 0.12, 0.14, false, 105);
        break;
      case 'ending':
        // Classic JRPG Hero Victory Fanfare!
        [
          [523.25, 0.14, 0.00], [523.25, 0.14, 0.14], [523.25, 0.14, 0.28],
          [659.25, 0.24, 0.42], [587.33, 0.18, 0.66], [659.25, 0.20, 0.84],
          [783.99, 0.34, 1.04], [1046.5, 0.72, 1.38],
        ].forEach(([f, d, t]) => {
          this._note(f, d, 'triangle', 0.20, t, true);
          this._note(f * 0.5, d, 'triangle', 0.12, t, false);
          this._note(f * 1.5, d, 'sine', 0.07, t + 0.02, true);
        });
        break;
    }
  }
}
