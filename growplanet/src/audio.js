// GROW PLANET (成長星球 · Ver.3 DX) — 5-Mood EYEZMAZE Music-Box BGM & Expressive Cinematic SFX

export class GrowAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.mood = 'peaceful'; // 'peaceful' | 'volcano' | 'ocean' | 'ice' | 'cyber'
    this.step = 0;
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
    else this.startBgm();
    return this.muted;
  }

  setMood(mood) {
    this.mood = mood || 'peaceful';
  }

  _tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  startBgm() {
    if (this.muted || this.bgmRunning) return;
    this.unlock();
    if (!this.ctx) return;
    this.bgmRunning = true;

    const melodies = {
      peaceful: {
        notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25],
        bass:  [261.63, 196.0, 220.0, 174.61],
        wave: 'triangle', tempo: 310,
      },
      volcano: {
        notes: [440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25],
        bass:  [146.83, 164.81, 174.61, 196.0],
        wave: 'triangle', tempo: 245,
      },
      ocean: {
        // Dreamy harp/celesta Atlantis wave arpeggio!
        notes: [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 783.99, 987.77, 1318.5, 987.77, 783.99, 587.33, 880.0, 1174.66, 987.77],
        bass:  [196.0, 246.94, 220.0, 146.83],
        wave: 'sine', tempo: 295,
      },
      ice: {
        // Sparkling high-octave crystalline Aurora music-box chimes!
        notes: [1046.5, 1318.5, 1567.98, 1318.5, 1174.66, 987.77, 1046.5, 783.99, 880.0, 1174.66, 1318.5, 1567.98, 1760.0, 1567.98, 1318.5, 1174.66],
        bass:  [261.63, 220.0, 174.61, 196.0],
        wave: 'sine', tempo: 325,
      },
      cyber: {
        // Playful upbeat chiptune synth arpeggio!
        notes: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 783.99, 987.77, 1318.5],
        bass:  [130.81, 146.83, 164.81, 196.0],
        wave: 'square', tempo: 215,
      },
    };

    const tick = () => {
      if (!this.bgmRunning || this.muted) return;
      const cfg = melodies[this.mood] || melodies.peaceful;
      const idx = this.step % cfg.notes.length;
      const vol = cfg.wave === 'square' ? 0.022 : 0.044;
      this._tone(cfg.notes[idx], 0.24, cfg.wave, vol);
      if (idx % 4 === 0) {
        const b = cfg.bass[(idx / 4) % cfg.bass.length];
        this._tone(b, 0.36, 'sine', 0.04);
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
    if (kind === 'place') {
      this._tone(360, 0.12, 'sine', 0.13, 0, 560);
      this._tone(740, 0.11, 'triangle', 0.09, 0.07);
    } else if (kind === 'levelup') {
      this._tone(523.25, 0.11, 'triangle', 0.1, 0);
      this._tone(659.25, 0.12, 'triangle', 0.1, 0.07);
      this._tone(783.99, 0.14, 'triangle', 0.11, 0.14);
    } else if (kind === 'max') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, 0.22, 'triangle', 0.12, i * 0.065);
      });
    } else if (kind === 'combo' || kind === 'beam') {
      [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
        this._tone(f, 0.2, 'sine', 0.12, i * 0.055);
      });
    } else if (kind === 'launch') {
      this._tone(160, 0.42, 'sawtooth', 0.11, 0, 920);
      this._tone(880, 0.26, 'triangle', 0.13, 0.34, 1320);
    } else if (kind === 'transform' || kind === 'slice') {
      this._tone(125, 0.42, 'sawtooth', 0.14, 0, 48);
      [392, 523.25, 659.25, 1046.5].forEach((f, i) => {
        this._tone(f, 0.26, 'triangle', 0.11, 0.12 + i * 0.06);
      });
    } else if (kind === 'mishap') {
      this._tone(310, 0.16, 'sawtooth', 0.09, 0, 160);
      this._tone(210, 0.22, 'sawtooth', 0.08, 0.12, 110);
    } else if (kind === 'ending') {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 880, 1046.5, 1318.5, 1567.98];
      fanfare.forEach((f, i) => this._tone(f, 0.32, 'triangle', 0.13, i * 0.09));
    } else if (kind === 'reset') {
      this._tone(520, 0.12, 'sine', 0.09, 0, 290);
    }
  }
}
