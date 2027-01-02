// GROW PLANET (成長星球 · Ver.3 DX) — Lush Symphonic Music-Box, Celesta & Harp Audio Engine
// Features soft delay-reverb sheen, polyphonic warm chords, 5 atmospheric world BGM arrangements,
// and layered cinematic SFX (fly-in swoosh, squash-pop, transformation boom, UFO beam, comet launch & fanfare!)

export class GrowAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverbIn = null;
    this.muted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.mood = 'peaceful'; // 'peaceful' | 'volcano' | 'ocean' | 'ice' | 'cyber'
    this.step = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.88;
        this.master.connect(this.ctx.destination);

        // Warm studio-style stereo-like delay/shimmer reverb bus for dreamy music-box glow!
        this.reverbIn = this.ctx.createGain();
        this.reverbIn.gain.value = 0.28;
        const d1 = this.ctx.createDelay(); d1.delayTime.value = 0.19;
        const d2 = this.ctx.createDelay(); d2.delayTime.value = 0.34;
        const fb = this.ctx.createGain(); fb.gain.value = 0.26;
        const flt = this.ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 3400;
        this.reverbIn.connect(d1);
        d1.connect(flt);
        flt.connect(this.master);
        flt.connect(d2);
        d2.connect(fb);
        fb.connect(d1);
        d2.connect(this.master);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopBgm();
    else this.startBgm();
    return this.muted;
  }

  setMood(mood) {
    this.mood = mood || 'peaceful';
  }

  _note(freq, dur, type = 'triangle', vol = 0.1, delay = 0, slideTo = null, wet = true) {
    if (this.muted || !this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    if (wet && this.reverbIn) gain.connect(this.reverbIn);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  _bell(freq, dur, vol = 0.06, delay = 0) {
    // Rich music-box / celesta timbre = fundamental sine + sparkling octave harmonic!
    this._note(freq, dur, 'sine', vol, delay, null, true);
    this._note(freq * 2, dur * 0.55, 'triangle', vol * 0.32, delay, null, true);
  }

  _chord(freqs, dur, vol = 0.03, delay = 0, wave = 'sine') {
    for (const f of freqs) this._note(f, dur, wave, vol, delay, null, true);
  }

  startBgm() {
    if (this.muted || this.bgmRunning) return;
    this.unlock();
    if (!this.ctx) return;
    this.bgmRunning = true;

    const songs = {
      peaceful: {
        notes:  [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25],
        chords: [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]],
        tempo: 300, style: 'bell',
      },
      volcano: {
        notes:  [440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
        chords: [[146.83, 220.0, 293.66], [164.81, 246.94, 329.63], [174.61, 261.63, 349.23], [196.0, 293.66, 392.0]],
        tempo: 240, style: 'warm',
      },
      ocean: {
        notes:  [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 783.99, 987.77, 1318.5, 987.77, 783.99, 587.33, 880.0, 1174.66, 987.77],
        chords: [[196.0, 293.66, 392.0], [246.94, 329.63, 493.88], [220.0, 329.63, 440.0], [146.83, 220.0, 293.66]],
        tempo: 285, style: 'harp',
      },
      ice: {
        notes:  [1046.5, 1318.5, 1567.98, 1318.5, 1174.66, 987.77, 1046.5, 783.99, 880.0, 1174.66, 1318.5, 1567.98, 1760.0, 1567.98, 1318.5, 1174.66],
        chords: [[261.63, 392.0, 523.25], [220.0, 329.63, 440.0], [174.61, 261.63, 349.23], [196.0, 293.66, 392.0]],
        tempo: 315, style: 'bell',
      },
      cyber: {
        notes:  [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 783.99, 987.77, 1318.5],
        chords: [[130.81, 196.0, 261.63], [146.83, 220.0, 293.66], [164.81, 246.94, 329.63], [196.0, 293.66, 392.0]],
        tempo: 215, style: 'synth',
      },
    };

    const tick = () => {
      if (!this.bgmRunning || this.muted) return;
      const cfg = songs[this.mood] || songs.peaceful;
      const idx = this.step % cfg.notes.length;
      const f = cfg.notes[idx];
      if (cfg.style === 'bell') this._bell(f, 0.34, 0.042);
      else if (cfg.style === 'harp') this._bell(f, 0.44, 0.040);
      else if (cfg.style === 'synth') this._note(f, 0.19, 'square', 0.018, 0, null, true);
      else this._note(f, 0.25, 'triangle', 0.045, 0, null, true);

      if (idx % 4 === 0) {
        const ch = cfg.chords[(idx / 4) % cfg.chords.length];
        this._chord(ch, 0.65, 0.022, 0, 'sine');
      }
      this.step++;
      this.bgmTimer = setTimeout(tick, cfg.tempo);
    };
    tick();
  }

  stopBgm() {
    this.bgmRunning = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  sfx(kind) {
    this.unlock();
    if (this.muted || !this.ctx) return;
    if (kind === 'flyin') {
      this._note(280, 0.18, 'sine', 0.08, 0, 680, true);
    } else if (kind === 'place') {
      this._note(340, 0.13, 'sine', 0.13, 0, 580, false);
      this._bell(784, 0.22, 0.085, 0.05);
    } else if (kind === 'levelup') {
      [523.25, 659.25, 783.99].forEach((f, i) => this._bell(f, 0.24, 0.08, i * 0.06));
    } else if (kind === 'max') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this._bell(f, 0.36, 0.09, i * 0.055));
    } else if (kind === 'combo' || kind === 'beam') {
      this._chord([523.25, 659.25, 783.99], 0.45, 0.05, 0);
      [587.33, 739.99, 880, 1174.66, 1567.98].forEach((f, i) => this._bell(f, 0.3, 0.085, i * 0.048));
    } else if (kind === 'launch') {
      this._note(150, 0.48, 'sawtooth', 0.10, 0, 960, true);
      this._bell(1046.5, 0.42, 0.11, 0.34);
      this._bell(1567.98, 0.45, 0.09, 0.42);
    } else if (kind === 'transform' || kind === 'slice') {
      this._note(115, 0.46, 'sawtooth', 0.14, 0, 44, true);
      this._chord([261.63, 392.0, 523.25], 0.7, 0.05, 0.08);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this._bell(f, 0.38, 0.09, 0.12 + i * 0.055));
    } else if (kind === 'mishap') {
      this._note(310, 0.16, 'sawtooth', 0.085, 0, 155, false);
      this._note(210, 0.24, 'sawtooth', 0.08, 0.12, 105, false);
    } else if (kind === 'ending') {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 880, 1046.5, 1318.5, 1567.98];
      fanfare.forEach((f, i) => this._bell(f, 0.5, 0.10, i * 0.09));
      this._chord([261.63, 329.63, 392.0, 523.25], 1.1, 0.045, 0.63);
    } else if (kind === 'reset') {
      this._note(520, 0.14, 'sine', 0.085, 0, 290, false);
    }
  }
}
