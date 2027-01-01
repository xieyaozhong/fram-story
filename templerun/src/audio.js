// TEMPLE RUN (神廟逃亡) — jungle percussion and sound effects, all synthesised with Web Audio.
//
// Music is written a little ahead on the audio clock, so the beat stays tight even when the picture is busy.

const LOOKAHEAD = 0.16;   // seconds of music kept queued
const TICK_MS = 45;

// Four-bar phrases in D minor pentatonic, one row per zone mood (0 = rest, otherwise semitones above D4).
const TUNES = {
  temple:  [[0, , 3, , 7, 5, 3, , 0, , -2, 0, 3, , 2, ,], [0, , 3, , 7, , 10, , 12, , 10, 7, 5, , 3, ,], [0, , 3, , 7, 5, 3, , 0, , -2, 0, 3, , 5, ,], [7, , 5, 3, , 5, 3, 0, , -2, , 0, , , , ,]],
  bridge:  [[7, , , 5, , 3, , , 5, , , 3, , 0, , ,], [3, , , 5, , 7, , , 10, , , 7, , 5, , ,], [12, , , 10, , 7, , , 5, , , 7, , 3, , ,], [5, , 3, , 0, , -2, , 0, , , , , , , ,]],
  cliff:   [[0, , 0, 7, , 0, 5, , 0, , 0, 3, , 5, 7, ,], [0, , 0, 7, , 10, 7, , 5, , 3, 5, , 3, 0, ,], [3, , 3, 10, , 3, 8, , 7, , 5, 3, , 5, 7, ,], [12, , 10, , 7, , 5, 3, , 5, 3, , 0, , , ,]],
  inferno: [[0, 0, , 1, 0, , -2, , 0, 0, , 3, 1, , 0, ,], [0, 0, , 1, 0, , 5, , 3, 3, , 1, 0, , -2, ,], [7, 7, , 8, 7, , 5, , 3, 3, , 5, 3, , 1, ,], [0, , 1, , 3, , 1, , 0, , , -2, 0, , , ,]],
};
const BASS = { temple: [0, 0, -4, -2], bridge: [0, 3, -4, -2], cliff: [0, -2, -4, 3], inferno: [0, 1, 0, -2] };

const hz = (semi, base = 293.66) => base * Math.pow(2, semi / 12);

export class TempleAudio {
  constructor(settings = {}) {
    this.ctx = null;
    this.music = settings.music !== false;
    this.sound = settings.sfx !== false;
    this.playing = false;
    this.bpm = 132;
    this.zone = 'temple';
    this.danger = false;
    this.boost = false;
    this.coinStreak = 0;
    this.lastCoin = -1;
  }

  // Browsers only allow sound after a touch or key press.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.attach(new AC({ latencyHint: 'interactive' }));
    }
    if (this.ctx.state !== 'running' && this.ctx.resume) this.ctx.resume().catch(() => {});
    return true;
  }

  attach(ctx) {
    this.ctx = ctx;
    const out = ctx.createDynamicsCompressor(); // glues the mix and catches pile-ups of effects
    out.threshold.value = -14;
    out.ratio.value = 5;
    out.attack.value = 0.004;
    out.release.value = 0.16;
    out.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.music ? 0.8 : 0;
    this.musicBus.connect(out);
    this.fxBus = ctx.createGain();
    this.fxBus.gain.value = this.sound ? 1 : 0;
    this.fxBus.connect(out);
    const n = ctx.sampleRate; // one second of noise, shared by every hiss and thud
    this.noise = ctx.createBuffer(1, n, n);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  setMusic(on) {
    this.music = on;
    if (this.ctx) this.musicBus.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.05);
  }

  setSound(on) {
    this.sound = on;
    if (this.ctx) this.fxBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.02);
  }

  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); }

  setSpeed(speed) { this.bpm = Math.max(128, Math.min(174, 104 + speed * 2.05)); }

  // ---------------------------------------------------------------- music

  startBgm(fresh = true) {
    if (!this.unlock() || this.playing) return;
    this.playing = true;
    if (fresh) this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(this.music ? 0.8 : 0, this.ctx.currentTime, 0.04);
    this.timer = setInterval(() => this._queue(), TICK_MS);
    this._queue();
  }

  stopBgm(fade = 0.12) {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, fade);
  }

  _queue() {
    const c = this.ctx;
    if (this.nextTime < c.currentTime) this.nextTime = c.currentTime + 0.02; // came back from a long stall
    while (this.nextTime < c.currentTime + LOOKAHEAD) {
      if (this.music) this._beat(this.nextTime, this.step);
      this.nextTime += 60 / this.bpm / 4;
      this.step++;
    }
  }

  _beat(t, step) {
    const s = step % 16;
    const bar = Math.floor(step / 16);
    const phrase = bar % 4;
    const b = this.musicBus;
    const fill = phrase === 3 && s >= 12;

    // big drums
    if (s === 0 || s === 6 || s === 10) this._drum(b, t, s === 0 ? 98 : 88, 42, 0.2, s === 0 ? 0.34 : 0.26);
    if (s === 4 || s === 12) { this._drum(b, t, 156, 74, 0.13, 0.2); this._hiss(b, t, 0.05, 0.05, 1900, 'bandpass'); }
    // hand drums answer
    if (s === 2 || s === 7 || s === 11 || s === 14 || fill) this._drum(b, t, [262, 330, 294, 350][(s + phrase) % 4], 190, 0.08, 0.1, 'triangle');
    // shaker runs, leaning on the off-beat
    this._hiss(b, t, 0.032, s % 2 ? 0.05 : 0.022, 5200, 'highpass');
    if (this.boost || (this.danger && s % 4 === 2)) this._hiss(b, t, 0.07, 0.045, 7600, 'highpass');

    // bass line
    const root = (BASS[this.zone] || BASS.temple)[phrase];
    if (s === 0 || s === 3 || s === 8 || s === 11) this._pluck(b, t, hz(root, 73.42), 0.26, 0.17, 'triangle', 420);

    // tune; the first two bars of a run are drums only
    const note = (TUNES[this.zone] || TUNES.temple)[phrase][s];
    if (note !== undefined && bar >= 2) {
      this._marimba(b, t, hz(note), 0.24, 0.1);
      if (bar % 8 >= 4) this._marimba(b, t + 0.004, hz(note + 12), 0.14, 0.035);
    }
    // the pack at your heels: a nervous pulse a semitone off
    if (this.danger && s % 2 === 0) this._pluck(b, t, hz(s % 4 ? 1 : 0, 146.83), 0.09, 0.085, 'sawtooth', 900);
  }

  // ---------------------------------------------------------------- instruments

  _env(out, t, peak, dur) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out);
    return g;
  }

  _osc(out, t, type, f0, f1, dur, peak) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    o.connect(this._env(out, t, peak, dur));
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  _drum(out, t, f0, f1, dur, vol, type = 'sine') { this._osc(out, t, type, f0, f1, dur, vol); }

  _hiss(out, t, dur, vol, freq, kind = 'highpass', to = 0) {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = kind;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    src.connect(f).connect(this._env(out, t, vol, dur));
    src.start(t, Math.random() * 0.7, dur + 0.02);
  }

  _marimba(out, t, f, dur, vol) {
    this._osc(out, t, 'sine', f, f, dur, vol);
    this._osc(out, t, 'sine', f * 3.93, f * 3.93, dur * 0.28, vol * 0.3); // the knock of the bar
  }

  _pluck(out, t, f, dur, vol, type, cut) {
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = cut;
    flt.connect(out);
    this._osc(flt, t, type, f, f, dur, vol);
  }

  // ---------------------------------------------------------------- effects

  sfx(name, arg) {
    if (!this.sound || !this.ctx) return;
    const t = this.ctx.currentTime + 0.001;
    const o = this.fxBus;
    switch (name) {
      case 'coin': { // climbs while you keep picking them up
        const since = t - this.lastCoin;
        if (since < 0.035) return;
        this.coinStreak = since < 0.42 ? Math.min(14, this.coinStreak + 1) : 0;
        this.lastCoin = t;
        const f = 780 * Math.pow(1.055, this.coinStreak) * (arg > 1 ? 1.12 : 1);
        this._osc(o, t, 'triangle', f, f, 0.1, 0.1);
        this._osc(o, t + 0.035, 'triangle', f * 1.5, f * 1.5, 0.14, 0.09);
        break;
      }
      case 'jump': this._osc(o, t, 'sine', 210, 520, 0.16, 0.14); this._hiss(o, t, 0.1, 0.05, 900, 'bandpass', 2200); break;
      case 'land': this._drum(o, t, 120, 52, 0.09, 0.13); this._hiss(o, t, 0.06, 0.05, 700, 'lowpass'); break;
      case 'lane': this._hiss(o, t, 0.1, 0.05, 1100, 'bandpass', 2400); break;
      case 'slide': this._hiss(o, t, 0.42, 0.17, 1700, 'bandpass', 420); break;
      case 'call': this._osc(o, t, 'triangle', 620, 620, 0.06, 0.07); break;
      case 'turn': this._osc(o, t, 'triangle', 420, 270, 0.1, 0.13); this._hiss(o, t, 0.2, 0.09, 800, 'bandpass', 2600); break;
      case 'step': this._drum(o, t, arg === 'wood' ? 196 : 128, 58, 0.05, arg === 'wood' ? 0.065 : 0.05); break;
      case 'pack': // the pack shrieks
        for (let i = 0; i < 3; i++) {
          const a = t + i * 0.11;
          this._osc(o, a, 'sawtooth', 640 + i * 110, 1180, 0.055, 0.055);
          this._osc(o, a + 0.05, 'sawtooth', 1180, 460, 0.07, 0.055);
        }
        break;
      case 'stumble': this._drum(o, t, 112, 32, 0.24, 0.26); this._hiss(o, t, 0.16, 0.12, 900, 'lowpass'); this.sfx('pack'); break;
      case 'smash': this._drum(o, t, 180, 40, 0.18, 0.22); this._hiss(o, t, 0.24, 0.2, 2600, 'bandpass', 500); break;
      case 'powerup': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._marimba(o, t + i * 0.055, f, 0.26, 0.13)); break;
      case 'ready': [587.33, 880, 1174.66].forEach((f, i) => this._marimba(o, t + i * 0.08, f, 0.34, 0.12)); break;
      case 'boost': this._osc(o, t, 'sawtooth', 170, 840, 0.5, 0.08); this._hiss(o, t, 0.7, 0.14, 500, 'bandpass', 4200); break;
      case 'idol':
        this._drum(o, t, 86, 28, 0.6, 0.32);
        [293.66, 440, 587.33, 880].forEach((f, i) => this._marimba(o, t + i * 0.05, f, 0.5, 0.1));
        setTimeout(() => this.sfx('pack'), 260);
        break;
      case 'crash': this._drum(o, t, 140, 26, 0.42, 0.34); this._hiss(o, t, 0.42, 0.24, 1200, 'lowpass', 200); break;
      case 'fall': this._osc(o, t, 'sine', 620, 70, 1.1, 0.16); this._hiss(o, t, 1.0, 0.08, 1800, 'bandpass', 300); break;
      case 'buy': [587.33, 783.99, 1174.66].forEach((f, i) => this._marimba(o, t + i * 0.06, f, 0.22, 0.13)); break;
      case 'tick': this._osc(o, t, 'triangle', arg ? 880 : 587, arg ? 880 : 587, 0.12, 0.13); break;
      default:
    }
  }
}
