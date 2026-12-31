// GROW PLANET (成長星球) — Cozy EYEZMAZE-Style Marimba/Music-Box BGM & Playful Chain-Reaction SFX

export class GrowAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.bgmTimer = null;
    this.step = 0;
    this.mood = 'peaceful'; // peaceful | volcano | victory
    this.noiseBuf = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.45;
      this.bgmGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.master);

      const sr = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, sr * 0.8, sr);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.42;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, slideTo = null, dest = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, freq = 600, type = 'bandpass', vol = 0.2, delay = 0) {
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(freq, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  setMood(mood) {
    if (this.mood === mood && this.bgmTimer) return;
    this.mood = mood;
    this.startBgm();
  }

  startBgm() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    // Warm, charming EYEZMAZE-like waltz/music-box loop!
    const peacefulLead = [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 659.25,
      523.25, 0, 440.00, 523.25, 659.25, 0, 587.33, 0,
      698.46, 0, 783.99, 880.00, 783.99, 659.25, 587.33, 0,
      523.25, 659.25, 783.99, 0, 1046.5, 0, 783.99, 0,
    ];
    const peacefulBass = [
      261.63, 0, 329.63, 0, 196.00, 0, 293.66, 0,
      220.00, 0, 261.63, 0, 196.00, 0, 293.66, 0,
      174.61, 0, 220.00, 0, 196.00, 0, 246.94, 0,
      261.63, 0, 329.63, 0, 261.63, 0, 196.00, 0,
    ];
    const volcanoLead = [
      293.66, 0, 349.23, 440.00, 415.30, 0, 349.23, 293.66,
      329.63, 0, 392.00, 493.88, 440.00, 0, 392.00, 0,
      587.33, 0, 523.25, 440.00, 415.30, 349.23, 329.63, 0,
      293.66, 349.23, 440.00, 0, 587.33, 0, 440.00, 0,
    ];
    const stepMs = this.mood === 'volcano' ? 235 : 275;
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.muted || document.hidden) return;
      const i = this.step++ % 32;
      const lead = this.mood === 'volcano' ? volcanoLead[i] : peacefulLead[i];
      const bass = peacefulBass[i];
      if (lead > 0) {
        this.tone(lead, 0.28, this.mood === 'volcano' ? 'triangle' : 'sine', 0.14, 0, null, this.bgmGain);
        // Music-box harmonic bell shimmer!
        this.tone(lead * 2, 0.12, 'sine', 0.045, 0.01, null, this.bgmGain);
      }
      if (bass > 0) {
        this.tone(this.mood === 'volcano' ? bass * 0.75 : bass, 0.34, 'triangle', 0.09, 0, null, this.bgmGain);
      }
    }, stepMs);
  }

  stopBgm() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }

  sfx(kind) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    if (kind === 'place') {
      this.tone(360, 0.12, 'sine', 0.24, 0, 620);
      this.tone(720, 0.14, 'triangle', 0.16, 0.05, 880);
    } else if (kind === 'levelup') {
      this.tone(523.25, 0.12, 'triangle', 0.22, 0);
      this.tone(659.25, 0.12, 'triangle', 0.22, 0.07);
      this.tone(783.99, 0.18, 'sine', 0.24, 0.14);
    } else if (kind === 'max') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => this.tone(n, 0.22, 'triangle', 0.22, idx * 0.065));
    } else if (kind === 'combo') {
      this.tone(587.33, 0.12, 'sine', 0.22, 0);
      this.tone(880.00, 0.16, 'triangle', 0.22, 0.06);
      this.tone(1174.66, 0.24, 'sine', 0.20, 0.12);
    } else if (kind === 'mishap') {
      this.tone(310, 0.14, 'sawtooth', 0.14, 0, 175);
      this.tone(210, 0.18, 'triangle', 0.16, 0.09, 130);
    } else if (kind === 'slice') {
      this.noise(0.55, 220, 'lowpass', 0.38, 0);
      this.tone(140, 0.45, 'sawtooth', 0.22, 0, 52);
      this.tone(480, 0.25, 'triangle', 0.16, 0.12, 920);
    } else if (kind === 'ending') {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
      fanfare.forEach((n, i) => this.tone(n, i === fanfare.length - 1 ? 0.65 : 0.16, 'triangle', 0.24, i * 0.11));
    } else if (kind === 'reset') {
      this.tone(540, 0.12, 'sine', 0.16, 0, 320);
    }
  }
}
