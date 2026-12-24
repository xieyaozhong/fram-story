// Unlight Symphonic Gothic Baroque WebAudio Engine
// Features: Procedural Cathedral Convolver Reverb + 3 Multi-Track Orchestral Compositions:
//   1. lobby ('導都圓舞曲 · Mansion Waltz' — C minor 3/4 Celesta, Strings & Pipe Organ)
//   2. duel  ('猩紅大鍵琴奏鳴曲 · Crimson Harpsichord Sonata' — D minor 144 BPM Harpsichord, Violin, Cello & Timpani)
//   3. boss  ('蒼白聖女鎮魂曲 · Requiem of the Shattered Doll' — E minor 156 BPM Pipe Organ, Choir, Lead Violin & Drums)

const FREQ = {
  G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50,
};

export const TRACKS = {
  lobby: {
    id: 'lobby',
    title: '導都圓舞曲 · Mansion Waltz',
    stepMs: 265, // Graceful 3/4 gothic music-box waltz (24 steps = 8 waltz bars)
    len: 24,
    // Celesta / Music Box haunting melody
    lead: [
      'G4', 'C5', 'Eb5', 'D5', 'C5', 'B4',
      'C5', 'Eb5', 'G5', 'F5', 'Eb5', 'D5',
      'Eb5', 'G5', 'Ab5', 'G5', 'F5', 'Eb5',
      'D5', 'C5', 'B4', 'D5', 'G4', null,
    ],
    // Harpsichord / Harp waltz accompaniment (oom-pah-pah)
    arp: [
      null, 'Eb4', 'G4', null, 'D4', 'G4',
      null, 'Eb4', 'G4', null, 'F4', 'Ab4',
      null, 'Eb4', 'G4', null, 'Ab4', 'C5',
      null, 'D4', 'F4', null, 'B3', 'D4',
    ],
    // Deep cello & pipe organ pedal on beat 1 of each waltz bar
    bass: [
      'C3', null, null, 'G2', null, null,
      'C3', null, null, 'F3', null, null,
      'Ab2', null, null, 'Eb3', null, null,
      'F3', null, null, 'G2', null, null,
    ],
    // Lush string pad chords every 6 steps
    pad: {
      0:  ['C4', 'Eb4', 'G4'],
      6:  ['C4', 'Eb4', 'G4'],
      12: ['Ab3', 'C4', 'Eb4'],
      18: ['G3', 'B3', 'D4'],
    },
    perc: [],
    leadVoice: 'celesta',
    padVoice: 'strings',
  },

  duel: {
    id: 'duel',
    title: '猩紅大鍵琴奏鳴曲 · Crimson Duel',
    stepMs: 138, // Urgent ~145 BPM baroque 16th-note gothic duel theme (64 steps = 8 intense bars!)
    len: 64,
    // Soaring tragic-heroic Baroque Violin melody!
    lead: [
      'D5', null, 'F5', null, 'A5', null, 'G5', 'F5',
      'E5', null, 'Cs5', null, 'A4', null, null, null,
      'Bb4', null, 'D5', null, 'F5', null, 'E5', 'D5',
      'E5', null, 'A4', null, 'Cs5', null, 'E5', null,
      'F5', null, 'A5', null, 'G5', null, 'F5', 'E5',
      'D5', null, 'F5', null, 'E5', null, 'D5', 'Cs5',
      'Bb4', null, 'A4', 'G4', 'A4', null, 'D5', null,
      'Cs5', null, 'E5', null, 'A5', null, null, null,
    ],
    // Virtuosic non-stop Harpsichord 16th-note baroque arpeggios!
    arp: [
      'D4', 'F4', 'A4', 'F4', 'D4', 'F4', 'A4', 'D5',
      'A3', 'Cs4', 'E4', 'A4', 'E4', 'Cs4', 'A3', 'E4',
      'Bb3', 'D4', 'F4', 'Bb4', 'F4', 'D4', 'Bb3', 'F4',
      'A3', 'Cs4', 'E4', 'G4', 'A4', 'G4', 'E4', 'Cs4',
      'F4', 'A4', 'C5', 'A4', 'C4', 'E4', 'G4', 'C5',
      'D4', 'F4', 'A4', 'F4', 'A3', 'Cs4', 'E4', 'A4',
      'G3', 'Bb3', 'D4', 'G4', 'F3', 'A3', 'D4', 'F4',
      'A3', 'Cs4', 'E4', 'G4', 'A4', 'E4', 'Cs4', 'A3',
    ],
    // Driving gothic cello bassline
    bass: [
      'D3', null, 'D3', null, 'A2', null, 'D3', null,
      'A2', null, 'A2', null, 'E3', null, 'Cs3', null,
      'Bb2', null, 'Bb2', null, 'F3', null, 'D3', null,
      'A2', null, 'A2', null, 'Cs3', null, 'E3', null,
      'F3', null, 'F3', null, 'C3', null, 'C3', null,
      'D3', null, 'D3', null, 'A2', null, 'A2', null,
      'G2', null, 'Bb2', null, 'D3', null, 'F3', null,
      'A2', null, 'Cs3', null, 'E3', null, 'A2', null,
    ],
    // Pipe organ / dark strings harmonic backbone
    pad: {
      0:  ['D4', 'F4', 'A4'],
      8:  ['A3', 'Cs4', 'E4'],
      16: ['Bb3', 'D4', 'F4'],
      24: ['A3', 'Cs4', 'E4'],
      32: ['F4', 'A4', 'C5'],
      40: ['D4', 'F4', 'A4'],
      48: ['G3', 'Bb3', 'D4'],
      56: ['A3', 'Cs4', 'G4'],
    },
    // Timpani ('T') + Crisp March Snare ('S')
    perc: [
      'T', null, null, null, 'S', null, 'T', null,
      'T', null, null, 'S', 'S', null, 'S', null,
      'T', null, null, null, 'S', null, 'T', null,
      'T', null, 'S', null, 'S', 'S', 'T', null,
      'T', null, null, null, 'S', null, 'T', null,
      'T', null, null, 'S', 'S', null, 'S', null,
      'T', null, 'T', null, 'S', null, 'T', null,
      'T', 'S', 'T', 'S', 'T', null, 'S', 'S',
    ],
    leadVoice: 'violin',
    padVoice: 'organ',
  },

  boss: {
    id: 'boss',
    title: '蒼白聖女鎮魂曲 · Doll Requiem',
    stepMs: 126, // Blistering ~158 BPM cathedral organ + choir + violin finale in E minor!
    len: 64,
    lead: [
      'E5', null, 'G5', 'Fs5', 'E5', null, 'B5', null,
      'A5', 'G5', 'Fs5', 'G5', 'Fs5', null, 'D5', null,
      'C5', null, 'E5', 'D5', 'C5', null, 'G5', null,
      'Fs5', null, 'Ds5', null, 'B4', null, 'Fs5', null,
      'E5', 'G5', 'B5', null, 'C6', null, 'B5', 'A5',
      'G5', 'Fs5', 'E5', null, 'B5', null, 'G5', null,
      'A5', null, 'G5', 'Fs5', 'E5', null, 'C5', null,
      'B4', null, 'Ds5', 'Fs5', 'B5', null, null, null,
    ],
    arp: [
      'E4', 'G4', 'B4', 'E5', 'B4', 'G4', 'E4', 'B4',
      'D4', 'Fs4', 'A4', 'D5', 'A4', 'Fs4', 'D4', 'A4',
      'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'G4',
      'B3', 'Ds4', 'Fs4', 'B4', 'Fs4', 'Ds4', 'B3', 'Fs4',
      'E4', 'G4', 'B4', 'E5', 'C4', 'E4', 'G4', 'C5',
      'G3', 'B3', 'E4', 'G4', 'B3', 'E4', 'G4', 'B4',
      'A3', 'C4', 'E4', 'A4', 'C4', 'E4', 'G4', 'C5',
      'B3', 'Ds4', 'Fs4', 'A4', 'B4', 'Fs4', 'Ds4', 'B3',
    ],
    bass: [
      'E3', 'E3', null, 'E3', 'B2', null, 'E3', null,
      'D3', 'D3', null, 'D3', 'A2', null, 'D3', null,
      'C3', 'C3', null, 'C3', 'G2', null, 'C3', null,
      'B2', 'B2', null, 'B2', 'Fs3', null, 'B2', null,
      'E3', null, 'G3', null, 'C3', null, 'E3', null,
      'E3', null, 'B2', null, 'E3', null, 'G3', null,
      'A2', null, 'C3', null, 'C3', null, 'A2', null,
      'B2', 'B2', 'Ds3', null, 'Fs3', null, 'B2', null,
    ],
    pad: {
      0:  ['E4', 'G4', 'B4'],
      8:  ['D4', 'Fs4', 'A4'],
      16: ['C4', 'E4', 'G4'],
      24: ['B3', 'Ds4', 'Fs4'],
      32: ['E4', 'G4', 'B4'],
      40: ['E4', 'G4', 'B4'],
      48: ['A3', 'C4', 'E4'],
      56: ['B3', 'Ds4', 'Fs4'],
    },
    perc: [
      'T', null, 'S', null, 'T', 'T', 'S', null,
      'T', null, 'S', null, 'T', null, 'S', 'S',
      'T', null, 'S', null, 'T', 'T', 'S', null,
      'T', 'S', 'T', 'S', 'T', 'T', 'S', 'S',
      'T', null, 'S', null, 'T', 'T', 'S', null,
      'T', null, 'S', null, 'T', null, 'S', 'S',
      'T', null, 'S', null, 'T', 'T', 'S', null,
      'T', 'S', 'T', 'S', 'T', 'S', 'T', 'S',
    ],
    leadVoice: 'violin',
    padVoice: 'choir',
  },
};

export const TRACK_ORDER = ['lobby', 'duel', 'boss'];

export class UnlightAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.wetGain = null;
    this.dryGain = null;
    this.muted = false;
    this.volume = 0.72;
    this.currentTrack = 'lobby';
    this.bgmTimer = null;
    this.step = 0;
    this.playing = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._setupMasterBus();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _setupMasterBus() {
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;

    // Silky procedural Gothic Cathedral Hall impulse response (1.9s warm stereo tail!)
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 1.9);
    const ir = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.7);
        const white = (Math.random() * 2 - 1) * decay;
        lp = lp * 0.72 + white * 0.28; // warm stone cathedral damping
        data[i] = lp;
      }
    }
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = ir;

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.78;
    this.wetGain = this.ctx.createGain();
    this.wetGain.gain.value = 0.42;

    this.dryGain.connect(this.master);
    this.reverb.connect(this.wetGain);
    this.wetGain.connect(this.master);
    this.master.connect(this.ctx.destination);
  }

  _send(node, wet = true) {
    node.connect(this.dryGain);
    if (wet && this.reverb) node.connect(this.reverb);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  getTrackMeta() {
    return TRACKS[this.currentTrack] || TRACKS.duel;
  }

  playTrack(trackId = 'duel') {
    if (!TRACKS[trackId]) trackId = 'duel';
    if (this.playing && this.currentTrack === trackId) return;
    this.stopBGM();
    this.currentTrack = trackId;
    this.playing = true;
    this.step = 0;
    const tr = TRACKS[trackId];
    this.bgmTimer = setInterval(() => this._tickTrack(tr), tr.stepMs);
  }

  cycleTrack() {
    const idx = TRACK_ORDER.indexOf(this.currentTrack);
    const next = TRACK_ORDER[(idx + 1) % TRACK_ORDER.length];
    this.playTrack(next);
    return TRACKS[next];
  }

  startBGM(trackId = 'duel') {
    this.playTrack(trackId);
  }

  stopBGM() {
    this.playing = false;
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }

  _tickTrack(tr) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const idx = this.step % tr.len;
    const stepSec = tr.stepMs / 1000;

    const leadNote = tr.lead[idx];
    if (leadNote && FREQ[leadNote]) {
      if (tr.leadVoice === 'celesta') this._celesta(FREQ[leadNote], stepSec * 2.4, 0.09);
      else this._violin(FREQ[leadNote], stepSec * 1.9, 0.072);
    }

    const arpNote = tr.arp[idx];
    if (arpNote && FREQ[arpNote]) {
      this._harpsichord(FREQ[arpNote], stepSec * 1.45, tr.id === 'lobby' ? 0.048 : 0.062);
    }

    const bassNote = tr.bass[idx];
    if (bassNote && FREQ[bassNote]) {
      this._cello(FREQ[bassNote], stepSec * 2.1, 0.088);
    }

    const chord = tr.pad[idx];
    if (chord) {
      for (const n of chord) {
        if (!FREQ[n]) continue;
        if (tr.padVoice === 'organ') this._pipeOrgan(FREQ[n], stepSec * 7.6, 0.036);
        else if (tr.padVoice === 'choir') this._choirPad(FREQ[n], stepSec * 7.6, 0.044);
        else this._stringPad(FREQ[n], stepSec * 5.8, 0.036);
      }
    }

    const p = tr.perc[idx];
    if (p === 'T') this._timpani(idx % 16 === 0 ? 78 : 98, 0.24, 0.14);
    else if (p === 'S') this._snare(0.085, 0.062);

    this.step++;
  }

  // ===== ORCHESTRAL INSTRUMENTS =====
  _harpsichord(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.002, t);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3600, t);
    f.frequency.exponentialRampToValueAtTime(780, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(f); o2.connect(f); f.connect(g);
    this._send(g, true);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  }

  _violin(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.004, t); // warm bowed ensemble shimmer
    vib.frequency.setValueAtTime(5.6, t);
    vibG.gain.setValueAtTime(freq * 0.007, t);
    vib.connect(vibG); vibG.connect(o1.frequency); vibG.connect(o2.frequency);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.setValueAtTime(2400, t);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.045);
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(bp); o2.connect(bp); bp.connect(g);
    this._send(g, true);
    o1.start(t); o2.start(t); vib.start(t);
    o1.stop(t + dur + 0.03); o2.stop(t + dur + 0.03); vib.stop(t + dur + 0.03);
  }

  _celesta(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'sine'; o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 3, t); // glassy music-box overtone
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.005);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.25, t + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35);
    o1.connect(g1); o2.connect(g2);
    this._send(g1, true); this._send(g2, true);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  }

  _pipeOrgan(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1550;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol * 0.9, t + dur - 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g); this._send(g, true);
    for (const [mul, type] of [[1, 'triangle'], [2, 'sine'], [0.5, 'sine']]) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq * mul, t);
      o.connect(lp);
      o.start(t); o.stop(t + dur + 0.03);
    }
  }

  _choirPad(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 0.996, t);
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 920; f.Q.value = 2.4; // dark gothic "Aaah" formant
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o1.connect(f); o2.connect(f); f.connect(g);
    this._send(g, true);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
  }

  _stringPad(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1100;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); this._send(g, true);
    o.start(t); o.stop(t + dur + 0.04);
  }

  _cello(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(480, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); this._send(g, false);
    o.start(t); o.stop(t + dur + 0.03);
  }

  _timpani(freq, dur, vol) {
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.35, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); this._send(g, true);
    o.start(t); o.stop(t + dur + 0.02);
  }

  _snare(dur, vol) {
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(hp); hp.connect(g); this._send(g, false);
    src.start(t);
  }

  // ===== TACTILE DUEL SFX =====
  _tone(freq, endFreq, dur, type = 'triangle', vol = 0.09, delay = 0, wet = true) {
    if (this.muted || !this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); this._send(g, wet);
    o.start(t); o.stop(t + dur + 0.02);
  }

  _noise(dur, vol = 0.08, delay = 0, bpFreq = 1200) {
    if (this.muted || !this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.setValueAtTime(bpFreq, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); this._send(g, false);
    src.start(t);
  }

  sfx(name) {
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'card_draw':
        this._noise(0.08, 0.09, 0, 2400);
        this._tone(480, 680, 0.06, 'sine', 0.05, 0, false);
        break;
      case 'card_place':
        this._noise(0.065, 0.11, 0, 950);
        this._tone(230, 130, 0.07, 'triangle', 0.09, 0, false);
        break;
      case 'card_flip':
        this._noise(0.06, 0.08, 0, 2800);
        this._tone(580, 960, 0.08, 'triangle', 0.07, 0.01, false);
        break;
      case 'move_clash':
        this._tone(293.66, 440, 0.15, 'sawtooth', 0.07, 0);
        this._tone(440, 587.33, 0.18, 'triangle', 0.07, 0.07);
        break;
      case 'skill_cutin':
        // Cathedral Bell + Dramatic Gothic Orchestral Chime!
        this._celesta(587.33, 0.72, 0.15);
        this._tone(880, 880, 0.58, 'triangle', 0.11, 0.04);
        this._tone(1174.66, 1174.66, 0.65, 'sine', 0.10, 0.09);
        this._timpani(110, 0.35, 0.18);
        this._noise(0.20, 0.11, 0, 1700);
        break;
      case 'dice_roll':
        for (let i = 0; i < 8; i++) {
          this._noise(0.04, 0.09, i * 0.045, 1450 + i * 220);
          this._tone(340 + Math.random() * 260, 190, 0.035, 'square', 0.035, i * 0.045, false);
        }
        break;
      case 'dice_clatter':
        this._noise(0.032, 0.075, 0, 1700 + Math.random() * 700);
        this._tone(320 + Math.random() * 240, 160, 0.03, 'triangle', 0.032, 0, false);
        break;
      case 'dice_clash':
        // Metallic sword-vs-shield cancellation clang!
        this._noise(0.07, 0.11, 0, 3200);
        this._tone(1280, 740, 0.11, 'triangle', 0.085, 0);
        this._tone(1820, 1420, 0.09, 'sine', 0.06, 0.015);
        break;
      case 'dice_strike':
        // Crisp single unblocked crimson sword hit!
        this._noise(0.11, 0.14, 0, 1500);
        this._tone(480, 115, 0.14, 'sawtooth', 0.10, 0);
        this._timpani(98, 0.18, 0.13);
        break;
      case 'attack_up':
        this._noise(0.14, 0.10, 0, 2100);
        this._tone(240, 560, 0.14, 'triangle', 0.075, 0);
        break;
      case 'dice_hit':
        this._noise(0.18, 0.17, 0, 1200);
        this._tone(520, 92, 0.20, 'sawtooth', 0.12, 0);
        this._timpani(82, 0.28, 0.18);
        break;
      case 'dice_block':
        this._tone(960, 1340, 0.14, 'triangle', 0.09, 0);
        this._tone(720, 540, 0.16, 'sine', 0.08, 0.03);
        break;
      case 'heal':
        this._celesta(523.25, 0.38, 0.10);
        setTimeout(() => { if (!this.muted && this.ctx) this._celesta(659.25, 0.42, 0.10); }, 85);
        setTimeout(() => { if (!this.muted && this.ctx) this._celesta(1046.5, 0.52, 0.11); }, 170);
        break;
      case 'debuff':
        this._tone(310, 135, 0.28, 'sawtooth', 0.08, 0);
        break;
      case 'char_ko':
        this._noise(0.36, 0.18, 0, 620);
        this._timpani(65, 0.48, 0.22);
        this._tone(240, 55, 0.45, 'sawtooth', 0.12, 0);
        break;
      case 'victory':
        ['D5', 'Fs5', 'A5', 'D5'].forEach((n, i) => {
          if (FREQ[n]) this._tone(FREQ[n] * (i === 3 ? 2 : 1), FREQ[n] * (i === 3 ? 2 : 1), 0.55, 'triangle', 0.10, i * 0.11);
        });
        break;
      case 'defeat':
        ['D4', 'C4', 'Bb3', 'A3'].forEach((n, i) => {
          if (FREQ[n]) this._tone(FREQ[n], FREQ[n] * 0.96, 0.48, 'sawtooth', 0.08, i * 0.15);
        });
        break;
    }
  }
}
