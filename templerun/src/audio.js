// TEMPLE RUN (神廟逃亡) — Jungle Tribal Percussion BGM & Thrilling Web Audio SFX Engine

export class TempleAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmActive = false;
    this.bgmTimer = null;
    this.step = 0;
    this.tempoBpm = 128;
    this.coinStreak = 0;
    this.lastCoinTs = 0;
  }

  unlock() {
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
    if (this.muted) this.stopBgm();
    return this.muted;
  }

  setTempoFromSpeed(speed) {
    // Dynamically escalates tribal drum urgency from 124 BPM -> 172 BPM!
    this.tempoBpm = Math.round(Math.max(124, Math.min(172, 102 + speed * 2.1)));
  }

  startBgm() {
    if (this.muted || this.bgmActive) return;
    this.unlock();
    if (!this.ctx) return;
    this.bgmActive = true;
    this.step = 0;
    const tick = () => {
      if (!this.bgmActive || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const s = this.step % 16;

      // Driving Jungle Taiko & Bongo Pattern (authentic Temple Run adrenaline!)
      if (s === 0 || s === 6 || s === 10) this._drum(now, 92, 42, 0.16, 0.18);
      if (s === 4 || s === 12) this._drum(now, 148, 72, 0.11, 0.12);
      if (s === 2 || s === 7 || s === 11 || s === 14) this._bongo(now, s % 4 === 2 ? 260 : 330, 0.08);
      if (s % 2 === 1) this._shaker(now, 0.032);

      // Haunting pentatonic temple marimba / bamboo flute pulse every bar!
      const melody = [293.66, 0, 349.23, 0, 440, 392, 349.23, 0, 293.66, 0, 261.63, 293.66, 349.23, 0, 329.63, 0];
      const f = melody[s];
      if (f > 0) this._marimba(now, f, 0.13, 0.055);

      this.step++;
      const ms = (60 / this.tempoBpm / 4) * 1000;
      this.bgmTimer = setTimeout(tick, ms);
    };
    tick();
  }

  stopBgm() {
    this.bgmActive = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _drum(t, f0, f1, dur, vol) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  _bongo(t, freq, vol) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.09);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  _shaker(t, vol) {
    const len = Math.floor(this.ctx.sampleRate * 0.035);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 4800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    src.connect(flt).connect(g).connect(this.ctx.destination);
    src.start(t);
  }

  _marimba(t, freq, dur, vol) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  sfx(name) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    if (name === 'coin') {
      // Iconic ascending musical pitch streak when grabbing lines of coins!
      const nowMs = performance.now();
      if (nowMs - this.lastCoinTs < 360) this.coinStreak = Math.min(12, this.coinStreak + 1);
      else this.coinStreak = 0;
      this.lastCoinTs = nowMs;
      const base = 780 * Math.pow(1.055, this.coinStreak);
      this._marimba(t, base, 0.09, 0.11);
      this._marimba(t + 0.035, base * 1.5, 0.11, 0.09);
      return;
    }

    if (name === 'jump') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.14);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.16);
      return;
    }

    if (name === 'slide') {
      // Dirt/stone skid whoosh
      const len = Math.floor(this.ctx.sampleRate * 0.24);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1600, t); flt.frequency.exponentialRampToValueAtTime(420, t + 0.24);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      src.connect(flt).connect(g).connect(this.ctx.destination);
      src.start(t);
      return;
    }

    if (name === 'turn') {
      this._bongo(t, 420, 0.12);
      this._shaker(t + 0.02, 0.09);
      return;
    }

    if (name === 'step_stone' || name === 'step_wood') {
      this._drum(t, name === 'step_wood' ? 190 : 125, 55, 0.045, 0.055);
      return;
    }

    if (name === 'monkey') {
      // Eerie Evil Demon Monkey shriek!
      for (let i = 0; i < 3; i++) {
        const st = t + i * 0.11;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(640 + i * 110, st);
        osc.frequency.exponentialRampToValueAtTime(1180, st + 0.05);
        osc.frequency.exponentialRampToValueAtTime(460, st + 0.10);
        g.gain.setValueAtTime(0.08, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.105);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(st); osc.stop(st + 0.11);
      }
      return;
    }

    if (name === 'stumble') {
      this._drum(t, 110, 32, 0.22, 0.24);
      this.sfx('monkey');
      return;
    }

    if (name === 'powerup') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => this._marimba(t + i * 0.055, f, 0.18, 0.13));
      return;
    }

    if (name === 'boost') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.42);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.48);
      return;
    }

    if (name === 'idol') {
      // Dramatic temple gong + rumble when snatching the Golden Idol!
      this._drum(t, 85, 28, 0.55, 0.30);
      [293.66, 440, 587.33, 880].forEach((f, i) => this._marimba(t + i * 0.05, f, 0.35, 0.10));
      setTimeout(() => this.sfx('monkey'), 260);
      return;
    }

    if (name === 'crash') {
      this._drum(t, 140, 26, 0.4, 0.32);
      const len = Math.floor(this.ctx.sampleRate * 0.35);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const flt = this.ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 900;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      src.connect(flt).connect(g).connect(this.ctx.destination);
      src.start(t);
      return;
    }

    if (name === 'buy') {
      [587.33, 783.99, 1174.66].forEach((f, i) => this._marimba(t + i * 0.06, f, 0.18, 0.13));
    }
  }
}
