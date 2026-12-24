// Official Unlight Original Audio Engine — Plays 100% Unmodified Official CPA/Techway MP3s (CC BY-ND 4.0)
// Track & SE mappings strictly follow MIT-licensed open-unlight/Unlight (LobbyBGM.as, DuelBGM.as, TitleBGM.as, se/*.as).

export const TRACKS = {
  lobby: {
    id: 'lobby',
    title: '導都洋館 · Lobby (ulbgm02)',
    short: '導都洋館',
    url: './assets/official/sound/bgm/ulbgm02.mp3',
    vol: 0.62,
  },
  title: {
    id: 'title',
    title: '星幽序曲 · Title (ulbgm01)',
    short: '星幽序曲',
    url: './assets/official/sound/bgm/ulbgm01.mp3',
    vol: 0.62,
  },
  castle: {
    id: 'castle',
    title: '霧影古堡 · 城 (bgm000)',
    short: '霧影古堡',
    url: './assets/official/sound/bgm/bgm000.mp3',
    vol: 0.58,
  },
  forest: {
    id: 'forest',
    title: '斬影森林 · 森 (bgm001)',
    short: '斬影森林',
    url: './assets/official/sound/bgm/bgm001.mp3',
    vol: 0.58,
  },
  town: {
    id: 'town',
    title: '導都夜巷 · 村 (bgm005)',
    short: '導都夜巷',
    url: './assets/official/sound/bgm/bgm005.mp3',
    vol: 0.58,
  },
  cathedral: {
    id: 'cathedral',
    title: '黑月聖堂 · 街 (bgm008)',
    short: '黑月聖堂',
    url: './assets/official/sound/bgm/bgm008.mp3',
    vol: 0.58,
  },
  graveyard: {
    id: 'graveyard',
    title: '鐵門墓園 · 墓地 (bgm004)',
    short: '鐵門墓園',
    url: './assets/official/sound/bgm/bgm004.mp3',
    vol: 0.58,
  },
  boss: {
    id: 'boss',
    title: '終焉魔王 · Boss (bgm010)',
    short: '終焉魔王',
    url: './assets/official/sound/bgm/bgm010.mp3',
    vol: 0.62,
  },
  gacha: {
    id: 'gacha',
    title: '暗房抽獎 · Darkroom (bgm012)',
    short: '暗房抽獎',
    url: './assets/official/sound/bgm/bgm012.mp3',
    vol: 0.60,
  },
};

export const TRACK_ORDER = ['lobby', 'title', 'gacha', 'castle', 'forest', 'town', 'cathedral', 'graveyard', 'boss'];

// Official unmodified Unlight SE MP3 mapping (from MIT-licensed open-unlight/Unlight sound/se/*.as)
const SE_FILES = {
  click:           { url: './assets/official/sound/se/ulse01.mp3',   vol: 0.60 },
  card_draw:       { url: './assets/official/sound/se/ulse06.mp3',   vol: 0.65 },
  card_place:      { url: './assets/official/sound/se/ulse28.mp3',   vol: 0.72 },
  card_open:       { url: './assets/official/sound/se/ulse29.mp3',   vol: 0.68 },
  card_flip:       { url: './assets/official/sound/se/ulse08.mp3',   vol: 0.72 },
  tarot_flip:      { url: './assets/official/sound/se/ulse23.mp3',   vol: 0.72 },
  move_clash:      { url: './assets/official/sound/se/ulse12.mp3',   vol: 0.75 },
  skill_cutin:     { url: './assets/official/sound/se/ulse13.mp3',   vol: 0.88 },
  attack_up:       { url: './assets/official/sound/se/ulse11.mp3',   vol: 0.65 },
  dice_roll:       { url: './assets/official/sound/se/ulse07.mp3',   vol: 0.75 },
  dice_clatter_a:  { url: './assets/official/sound/se/ulse07_1.mp3', vol: 0.52 },
  dice_clatter_b:  { url: './assets/official/sound/se/ulse07_2.mp3', vol: 0.52 },
  dice_clash:      { url: './assets/official/sound/se/ulse14.mp3',   vol: 0.72 },
  dice_block:      { url: './assets/official/sound/se/ulse14.mp3',   vol: 0.76 },
  dice_hit:        { url: './assets/official/sound/se/ulse09.mp3',   vol: 0.82 },
  dice_strike:     { url: './assets/official/sound/se/ulse09.mp3',   vol: 0.80 },
  dice_strike_gun: { url: './assets/official/sound/se/ulse10_f.mp3', vol: 0.80 },
  char_ko:         { url: './assets/official/sound/se/ulse09.mp3',   vol: 0.92 },
  victory:         { url: './assets/official/sound/se/ulse16.mp3',   vol: 0.80 },
  defeat:          { url: './assets/official/sound/se/ulse15.mp3',   vol: 0.80 },
};

export class UnlightAudio {
  constructor() {
    this.ctx = null;
    this.seGain = null;
    this.muted = false;
    this.volume = 0.82;
    this.currentTrack = 'lobby';
    this.playing = false;
    this.pendingPlay = false;

    this.bgmAudio = null;
    this.bgmCache = new Map();       // trackId -> HTMLAudioElement
    this.seBuffers = new Map();      // seKey -> AudioBuffer
    this.seLoading = new Map();      // seKey -> Promise<AudioBuffer|null>
    this.clatterFlip = false;
    this._fadeTimer = null;

    if (typeof window !== 'undefined') {
      const autoResume = () => {
        this.unlock();
        if (this.pendingPlay && !this.muted) {
          this.pendingPlay = false;
          this._startBgmElement(this.currentTrack);
        }
      };
      window.addEventListener('pointerdown', autoResume, { passive: true });
      window.addEventListener('keydown', autoResume, { passive: true });
    }
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.seGain = this.ctx.createGain();
        this.seGain.gain.value = this.muted ? 0 : this.volume;
        this.seGain.connect(this.ctx.destination);
        this._preloadCoreSe();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _preloadCoreSe() {
    const core = ['card_place', 'card_flip', 'card_draw', 'move_clash', 'skill_cutin', 'dice_roll', 'dice_clatter_a', 'dice_clatter_b', 'dice_clash', 'dice_hit', 'dice_strike_gun'];
    for (const k of core) this._loadSeBuffer(k);
  }

  _loadSeBuffer(key) {
    if (!this.ctx || !SE_FILES[key]) return Promise.resolve(null);
    if (this.seBuffers.has(key)) return Promise.resolve(this.seBuffers.get(key));
    if (this.seLoading.has(key)) return this.seLoading.get(key);
    const p = fetch(SE_FILES[key].url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
      .then((buf) => {
        if (buf) this.seBuffers.set(key, buf);
        return buf;
      })
      .catch(() => null);
    this.seLoading.set(key, p);
    return p;
  }

  _getBgmElement(trackId) {
    const tr = TRACKS[trackId] || TRACKS.castle;
    if (this.bgmCache.has(tr.id)) return this.bgmCache.get(tr.id);
    if (typeof Audio === 'undefined') return null;
    const el = new Audio(tr.url);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    this.bgmCache.set(tr.id, el);
    return el;
  }

  _fadeVolume(el, targetVol, ms = 280, pauseAtZero = false) {
    if (!el) return;
    const startVol = el.volume;
    const startT = performance.now();
    const step = (now) => {
      const u = Math.min(1, (now - startT) / Math.max(1, ms));
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * u));
      if (u < 1) {
        requestAnimationFrame(step);
      } else if (pauseAtZero && targetVol <= 0.001) {
        el.pause();
      }
    };
    requestAnimationFrame(step);
  }

  _startBgmElement(trackId) {
    const tr = TRACKS[trackId] || TRACKS.castle;
    const nextEl = this._getBgmElement(tr.id);
    if (!nextEl) return;

    if (this.bgmAudio && this.bgmAudio !== nextEl) {
      const old = this.bgmAudio;
      this._fadeVolume(old, 0, 240, true);
    }

    this.bgmAudio = nextEl;
    const targetVol = this.muted ? 0 : Math.min(1, tr.vol * this.volume);

    if (nextEl.paused) {
      nextEl.currentTime = 0;
      nextEl.volume = 0;
      const playPromise = nextEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.playing = true;
            this.pendingPlay = false;
            this._fadeVolume(nextEl, targetVol, 340, false);
          })
          .catch(() => {
            // Browser blocked autoplay before user gesture; auto-resume hook will start on first interaction!
            this.pendingPlay = true;
          });
      } else {
        this.playing = true;
        this._fadeVolume(nextEl, targetVol, 340, false);
      }
    } else {
      this.playing = true;
      this._fadeVolume(nextEl, targetVol, 240, false);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.seGain && this.ctx) {
      this.seGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
    if (this.bgmAudio) {
      const tr = TRACKS[this.currentTrack] || TRACKS.castle;
      const target = this.muted ? 0 : Math.min(1, tr.vol * this.volume);
      if (this.muted) {
        this.bgmAudio.volume = 0;
      } else {
        this.bgmAudio.volume = target;
        if (this.bgmAudio.paused) this._startBgmElement(this.currentTrack);
      }
    }
    return this.muted;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.seGain && this.ctx && !this.muted) {
      this.seGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
    if (this.bgmAudio && !this.muted) {
      const tr = TRACKS[this.currentTrack] || TRACKS.castle;
      this.bgmAudio.volume = Math.min(1, tr.vol * this.volume);
    }
  }

  getTrackMeta() {
    return TRACKS[this.currentTrack] || TRACKS.castle;
  }

  playTrack(trackId = 'castle') {
    if (trackId === 'duel') trackId = 'castle';
    if (!TRACKS[trackId]) trackId = 'castle';
    if (this.currentTrack === trackId && this.playing && this.bgmAudio && !this.bgmAudio.paused) return;
    this.currentTrack = trackId;
    this._startBgmElement(trackId);
  }

  cycleTrack() {
    const idx = TRACK_ORDER.indexOf(this.currentTrack);
    const next = TRACK_ORDER[(idx + 1) % TRACK_ORDER.length];
    this.playTrack(next);
    return TRACKS[next];
  }

  startBGM(trackId = 'castle') {
    this.playTrack(trackId);
  }

  stopBGM() {
    this.playing = false;
    this.pendingPlay = false;
    if (this.bgmAudio) {
      this._fadeVolume(this.bgmAudio, 0, 180, true);
    }
  }

  _playBuffer(buf, vol = 0.75, rate = 1.0) {
    if (!buf || !this.ctx || !this.seGain || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.seGain);
    src.start(0);
  }

  _playSoftSynth(freq, endFreq, dur, type = 'triangle', vol = 0.08, delay = 0) {
    if (this.muted || !this.ctx || !this.seGain) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.seGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  sfx(name) {
    if (this.muted) return;
    this.unlock();

    if (name === 'heal') {
      this._playSoftSynth(523.25, 659.25, 0.25, 'sine', 0.09, 0);
      this._playSoftSynth(659.25, 1046.5, 0.35, 'triangle', 0.08, 0.09);
      return;
    }
    if (name === 'debuff') {
      this._playSoftSynth(290, 130, 0.28, 'sawtooth', 0.07, 0);
      return;
    }

    let key = name;
    let rate = 1.0;
    if (name === 'dice_clatter') {
      this.clatterFlip = !this.clatterFlip;
      key = this.clatterFlip ? 'dice_clatter_a' : 'dice_clatter_b';
      rate = 0.94 + Math.random() * 0.14;
    } else if (name === 'dice_strike') {
      rate = 0.96 + Math.random() * 0.09;
    } else if (name === 'dice_clash') {
      rate = 0.96 + Math.random() * 0.10;
    }

    const meta = SE_FILES[key];
    if (!meta) return;

    const cached = this.seBuffers.get(key);
    if (cached) {
      this._playBuffer(cached, meta.vol, rate);
    } else {
      this._loadSeBuffer(key).then((buf) => {
        if (buf && !this.muted) this._playBuffer(buf, meta.vol, rate);
      });
    }
  }
}
