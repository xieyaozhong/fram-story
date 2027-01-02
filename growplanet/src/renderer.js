// GROW PLANET (成長星球 · Ver.3 DX ULTRA) — AAA Studio-Grade 60fps Cinematic Renderer
// Combines:
//  - 5 Painted Storybook HD Parallax Backdrops (Peaceful Ghibli Sky, Volcano Cosmos, Atlantis Ocean, Aurora Ice, Cyber Nebula)
//  - 10 Genuine Kenney CC0 Particle Pack VFX Sprites rendered with Cached Color-Tinting & True Additive HDR Bloom
//  - 30 Hand-Illustrated EYEZMAZE-Style Sprites with Elastic Squash-and-Stretch, Drop Shadows & Continuous Live Emitters
//  - Dynamic Cinematic Camera Director (Spring Zoom, Focus Pan, Sleek Letterbox Bars, Sweeping Milestone Cutscene Banners!)

import { PANELS, PANEL_MAP } from './data.js?v=gp8';
import { PlanetSkitDirector } from './skits.js?v=gp8';

export const PANEL_ANGLES = {
  ladder:    -Math.PI * 0.50,
  hill:      -Math.PI * 0.22,
  egg:        Math.PI * 0.04,
  pipe:       Math.PI * 0.22,
  plate:      Math.PI * 0.36,
  screw:      Math.PI * 0.50,
  screen:     Math.PI * 0.65,
  gear:       Math.PI * 0.80,
  tornado:    Math.PI * 0.96,
  propeller: -Math.PI * 0.88,
  cube:      -Math.PI * 0.72,
  ball:      -Math.PI * 0.60,
};

const SPRITE_KEYS = {
  planet_green:  './assets/sprites/spr_planet_green.png?v=gp6',
  planet_sliced: './assets/sprites/spr_planet_sliced.png?v=gp6',
  planet_ocean:  './assets/sprites/spr_planet_ocean.png?v=gp6',
  planet_ice:    './assets/sprites/spr_planet_ice.png?v=gp6',
  planet_cyber:  './assets/sprites/spr_planet_cyber.png?v=gp6',
  sun:           './assets/sprites/spr_sun.png?v=gp6',
  ufo:           './assets/sprites/spr_ufo.png?v=gp6',
  mecha_gold:    './assets/sprites/spr_mecha_gold.png?v=gp6',
  mountain_max:  './assets/sprites/spr_mountain_max.png?v=gp6',
  village:       './assets/sprites/spr_village.png?v=gp6',
  mascot:        './assets/sprites/spr_mascot.png?v=gp6',
  robot_silver:  './assets/sprites/spr_robot_silver.png?v=gp6',
  dish:          './assets/sprites/spr_dish.png?v=gp6',
  train:         './assets/sprites/spr_train.png?v=gp6',
  phoenix:       './assets/sprites/spr_phoenix.png?v=gp6',
  volcano:       './assets/sprites/spr_volcano.png?v=gp6',
  comet_sun:     './assets/sprites/spr_comet_sun.png?v=gp6',
  windmill:      './assets/sprites/spr_windmill.png?v=gp6',
  tv_dome:       './assets/sprites/spr_tv_dome.png?v=gp6',
  gear:          './assets/sprites/spr_gear.png?v=gp6',
  tornado:       './assets/sprites/spr_tornado.png?v=gp6',
  pipe:          './assets/sprites/spr_pipe.png?v=gp6',
  screw:         './assets/sprites/spr_screw.png?v=gp6',
  whale:         './assets/sprites/spr_whale.png?v=gp6',
  submarine:     './assets/sprites/spr_submarine.png?v=gp6',
  atlantis:      './assets/sprites/spr_atlantis.png?v=gp6',
  ice_castle:    './assets/sprites/spr_ice_castle.png?v=gp6',
  ice_sleigh:    './assets/sprites/spr_ice_sleigh.png?v=gp6',
  starship:      './assets/sprites/spr_starship.png?v=gp6',
  biodome:       './assets/sprites/spr_biodome.png?v=gp6',
};

const BG_KEYS = {
  green:   './assets/bg/bg_green.jpg?v=gp6',
  volcano: './assets/bg/bg_volcano.jpg?v=gp6',
  ocean:   './assets/bg/bg_ocean.jpg?v=gp6',
  ice:     './assets/bg/bg_ice.jpg?v=gp6',
  cyber:   './assets/bg/bg_cyber.jpg?v=gp6',
};

// Genuine CC0 Kenney Particle Pack + Smoke/Explosion + Vector Emotes (36 HD CC0 Assets!)
const VFX_KEYS = {
  star:       './assets/vfx/vfx_star.png?v=gp8',
  star4:      './assets/vfx/vfx_star4.png?v=gp8',
  flare:      './assets/vfx/vfx_flare.png?v=gp8',
  magic:      './assets/vfx/vfx_magic.png?v=gp8',
  ring:       './assets/vfx/vfx_ring.png?v=gp8',
  smoke:      './assets/vfx/vfx_smoke.png?v=gp8',
  spark:      './assets/vfx/vfx_spark.png?v=gp8',
  twirl:      './assets/vfx/vfx_twirl.png?v=gp8',
  light:      './assets/vfx/vfx_light.png?v=gp8',
  fire:       './assets/vfx/vfx_fire.png?v=gp8',
  slash:      './assets/vfx/vfx_slash.png?v=gp8',
  slash2:     './assets/vfx/vfx_slash2.png?v=gp8',
  rune1:      './assets/vfx/vfx_rune1.png?v=gp8',
  rune2:      './assets/vfx/vfx_rune2.png?v=gp8',
  rune3:      './assets/vfx/vfx_rune3.png?v=gp8',
  muzzle:     './assets/vfx/vfx_muzzle.png?v=gp8',
  jet:        './assets/vfx/vfx_jet.png?v=gp8',
  streak:     './assets/vfx/vfx_streak.png?v=gp8',
  beamline:   './assets/vfx/vfx_beamline.png?v=gp8',
  scorch:     './assets/vfx/vfx_scorch.png?v=gp8',
  flame:      './assets/vfx/vfx_flame.png?v=gp8',
  shockring:  './assets/vfx/vfx_shockring.png?v=gp8',
  cloud1:     './assets/vfx/vfx_cloud1.png?v=gp8',
  cloud2:     './assets/vfx/vfx_cloud2.png?v=gp8',
  cloud3:     './assets/vfx/vfx_cloud3.png?v=gp8',
  expStrip:   './assets/vfx/vfx_explosion_strip.png?v=gp8',
};

const EMOTE_KEYS = {
  heart:    './assets/emotes/emote_heart.png?v=gp8',
  idea:     './assets/emotes/emote_idea.png?v=gp8',
  star:     './assets/emotes/emote_star.png?v=gp8',
  stars:    './assets/emotes/emote_stars.png?v=gp8',
  music:    './assets/emotes/emote_music.png?v=gp8',
  alert:    './assets/emotes/emote_alert.png?v=gp8',
  drop:     './assets/emotes/emote_drop.png?v=gp8',
  anger:    './assets/emotes/emote_anger.png?v=gp8',
  swirl:    './assets/emotes/emote_swirl.png?v=gp8',
  happy:    './assets/emotes/emote_happy.png?v=gp8',
  laugh:    './assets/emotes/emote_laugh.png?v=gp8',
  question: './assets/emotes/emote_question.png?v=gp8',
};

export class GrowPlanetRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.W = 1200;
    this.H = 900;
    this.time = 0;
    this.shake = 0;
    this.screenFlash = { alpha: 0, color: '#ffffff' };
    this.themeBlend = { volcano: 0, ocean: 0, ice: 0, cyber: 0 };

    // Cinematic Camera Director State!
    this.camZoom = 1.0;
    this.camTargetZoom = 1.0;
    this.camFocusX = 0;
    this.camFocusY = 0;
    this.camTargetX = 0;
    this.camTargetY = 0;
    this.camHoldTimer = 0;
    this.letterbox = 0;
    this.letterboxTarget = 0;
    this.banner = null; // { title, sub, color, life, maxLife }

    // Expressive VFX Queues
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.beams = [];
    this.shockwaves = [];
    this.flyingIcons = [];
    this.ballistics = [];
    this.particles = []; // { x, y, vx, vy, size, vfx, color, alpha, rot, vrot, life, maxLife, additive }
    this.explosions = []; // 9-frame animated CC0 explosion strips!
    this.emoteBubbles = []; // Crisp CC0 Kenney Vector Emote speech bubbles!
    this.meteors = []; // Deep-space shooting stars!
    this.meteorTimer = 1.6;
    this.orbitClouds = Array.from({ length: 5 }, (_, i) => ({
      angle: i * 1.26,
      dist: 1.22 + (i % 3) * 0.14,
      speed: (i % 2 === 0 ? 1 : -1) * (0.045 + i * 0.008),
      scale: 0.72 + (i % 3) * 0.24,
      key: `cloud${(i % 3) + 1}`,
    }));
    this.sliceCutTimer = 0;
    this.emitAccum = 0;
    this.skitDirector = new PlanetSkitDirector(this);

    this.colonists = Array.from({ length: 6 }, (_, i) => ({
      angle: i * 1.05,
      speed: (i % 2 === 0 ? 1 : -1) * (0.20 + i * 0.035),
      phase: i * 1.7,
    }));
    this.ambientDrops = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.293) % 1,
      y: (i * 0.617) % 1,
      size: 0.6 + (i % 4) * 0.35,
      speed: 0.045 + (i % 5) * 0.016,
      phase: i * 1.3,
    }));

    this.sprites = {};
    this.bgs = {};
    this.vfx = {};
    this.emotes = {};
    this.panelIcons = {};
    this.tintCache = new Map();
    this._preloadAll();
    this.resize();
  }

  _preloadAll() {
    for (const [k, url] of Object.entries(SPRITE_KEYS)) {
      const img = new Image(); img.src = url; this.sprites[k] = img;
    }
    for (const [k, url] of Object.entries(BG_KEYS)) {
      const img = new Image(); img.src = url; this.bgs[k] = img;
    }
    for (const [k, url] of Object.entries(VFX_KEYS)) {
      const img = new Image(); img.src = url; this.vfx[k] = img;
    }
    for (const [k, url] of Object.entries(EMOTE_KEYS)) {
      const img = new Image(); img.src = url; this.emotes[k] = img;
    }
    for (const p of PANELS) {
      const img = new Image(); img.src = `${p.icon}?v=gp8`; this.panelIcons[p.id] = img;
    }
  }

  _img(map, key) {
    const im = map[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  // Ultra-fast cached offscreen color tinting for Kenney CC0 white-alpha VFX sprites!
  _getTintedVfx(key, color) {
    const src = this._img(this.vfx, key);
    if (!src) return null;
    if (!color || color === '#ffffff') return src;
    const ck = `${key}|${color}`;
    let c = this.tintCache.get(ck);
    if (c) return c;
    if (this.tintCache.size > 120) this.tintCache.clear();
    c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.drawImage(src, 0, 0, 128, 128);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    this.tintCache.set(ck, c);
    return c;
  }

  _drawVfx(ctx, key, x, y, size, color = '#ffffff', alpha = 1, rot = 0, additive = true) {
    const im = this._getTintedVfx(key, color);
    if (!im || alpha <= 0.01) return;
    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    if (rot !== 0) ctx.rotate(rot);
    ctx.drawImage(im, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }

  _drawSpr(ctx, key, h, yOff = 0, centered = false) {
    const im = this._img(this.sprites, key);
    if (!im) return false;
    const aspect = im.naturalWidth / im.naturalHeight;
    const dh = h;
    const dw = dh * aspect;
    if (centered) ctx.drawImage(im, -dw * 0.5, yOff - dh * 0.5, dw, dh);
    else ctx.drawImage(im, -dw * 0.5, yOff - dh, dw, dh);
    return true;
  }

  resize() {
    const rect = this.canvas?.getBoundingClientRect?.();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = rect && rect.width > 120 ? Math.round(rect.width * dpr) : 1200;
    const ch = rect && rect.height > 120 ? Math.round(rect.height * dpr) : 900;
    const targetW = Math.max(840, Math.min(1800, cw));
    const targetH = Math.max(640, Math.min(1350, ch));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.W = this.canvas.width;
    this.H = this.canvas.height;
  }

  resetFx() {
    this.themeBlend = { volcano: 0, ocean: 0, ice: 0, cyber: 0 };
    this.shake = 0;
    this.screenFlash = { alpha: 0, color: '#ffffff' };
    this.camZoom = 1.0; this.camTargetZoom = 1.0;
    this.camFocusX = 0; this.camFocusY = 0;
    this.camTargetX = 0; this.camTargetY = 0;
    this.camHoldTimer = 0;
    this.letterbox = 0; this.letterboxTarget = 0;
    this.banner = null;
    this.popAnim = {};
    this.popups = [];
    this.arcs = [];
    this.beams = [];
    this.shockwaves = [];
    this.flyingIcons = [];
    this.ballistics = [];
    this.particles = [];
    this.explosions = [];
    this.emoteBubbles = [];
    this.sliceCutTimer = 0;
    if (this.skitDirector) this.skitDirector.reset();
  }

  _spawnExplosion(x, y, size = 140, dur = 0.56) {
    if (this.explosions.length > 14) this.explosions.shift();
    this.explosions.push({ x, y, size, t: 0, dur, rot: Math.random() * Math.PI * 2 });
  }

  spawnEmote(key, x, y, dur = 1.25) {
    if (!this.emotes[key]) return;
    if (this.emoteBubbles.length > 16) this.emoteBubbles.shift();
    this.emoteBubbles.push({ key, x, y, t: 0, dur });
  }

  // Interactive Click-to-Poke Diorama Easter Egg!
  pokeAt(normX, normY, state) {
    const px = normX * this.W;
    const py = normY * this.H;
    const { cx, cy, R, s } = this.getPlanetGeom();

    // Check placed structures around the globe
    let hitId = null;
    let bestDist = 56 * s;
    for (const p of PANELS) {
      if ((state.levels[p.id] || 0) <= 0) continue;
      const pos = this.getAnchorPos(p.id, 34 * s);
      const d = Math.hypot(px - pos.x, py - pos.y);
      if (d < bestDist) { bestDist = d; hitId = p.id; }
    }

    if (hitId) {
      this.popAnim[hitId] = { t: 0, dur: 0.55 };
      const pos = this.getAnchorPos(hitId, 46 * s);
      const emoteMap = {
        egg: 'happy', hill: state.flags.volcanoMode ? 'anger' : 'music', cube: 'stars',
        ladder: 'idea', pipe: 'music', propeller: 'star', tornado: 'swirl',
        gear: 'idea', plate: 'alert', screw: 'star', screen: 'laugh', ball: 'heart',
      };
      this.spawnEmote(emoteMap[hitId] || 'happy', pos.x, pos.y - 12 * s, 1.3);
      if (hitId === 'hill' && state.flags.volcanoMode) {
        this._spawnExplosion(pos.x, pos.y, 125 * s, 0.52);
        this.shake = 7 * s;
      } else {
        this._spawnBurst(pos.x, pos.y, '#ffe878', 10, s, 'star');
      }
      if (this.skitDirector) {
        const others = PANELS.filter((x) => x.id !== hitId && (state.levels[x.id] || 0) > 0);
        if (others.length > 0) {
          const dst = others[Math.floor(Math.random() * others.length)].id;
          this.skitDirector.onEvent({ type: 'combo', from: hitId, target: dst }, state);
        }
      }
      return { hit: hitId, sfx: hitId === 'hill' && state.flags.volcanoMode ? 'launch' : 'combo' };
    }

    // Poke the planet globe center -> Happy celebration wave!
    if (Math.hypot(px - cx, py - cy) < R * 1.05) {
      this.shockwaves.push({ x: px, y: py, r: 8 * s, maxR: 78 * s, color: '#fff296', life: 0.45, maxLife: 0.45 });
      this._spawnBurst(px, py, '#ffe878', 10, s, 'star4');
      this.spawnEmote(Math.random() < 0.5 ? 'heart' : 'happy', px, py - 24 * s, 1.2);
      return { hit: 'planet', sfx: 'levelup' };
    }
    return null;
  }

  clearPopups() {
    this.popups = [];
    this.arcs = [];
    this.banner = null;
    this.letterboxTarget = 0;
    this.camTargetZoom = 1.0;
    this.camTargetX = 0;
    this.camTargetY = 0;
  }

  getPlanetGeom() {
    const minDim = Math.min(this.W, this.H);
    const R = Math.round(minDim * 0.232);
    const cx = this.W * 0.5;
    const cy = this.H * 0.51 + Math.sin(this.time * 1.6) * (minDim * 0.006);
    return { cx, cy, R, s: R / 155 };
  }

  getAnchorPos(id, extraR = 0) {
    const { cx, cy, R } = this.getPlanetGeom();
    const ang = PANEL_ANGLES[id] ?? -Math.PI * 0.5;
    const r = R + extraR;
    return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r, ang };
  }

  _triggerCinematicFocus(zoom, fx, fy, dur, bannerTitle = null, bannerSub = null, bannerColor = '#ffe678') {
    this.camTargetZoom = zoom;
    this.camTargetX = fx;
    this.camTargetY = fy;
    this.camHoldTimer = Math.max(this.camHoldTimer, dur);
    this.letterboxTarget = 1;
    if (bannerTitle) {
      this.banner = { title: bannerTitle, sub: bannerSub || '', color: bannerColor, life: dur + 0.55, maxLife: dur + 0.55 };
    }
  }

  _spawnVfxParticle(opts) {
    if (this.particles.length > 260) this.particles.shift();
    this.particles.push({
      x: opts.x, y: opts.y,
      vx: opts.vx || 0, vy: opts.vy || 0,
      size: opts.size || 24,
      grow: opts.grow || 0,
      vfx: opts.vfx || 'star4',
      color: opts.color || '#ffffff',
      alpha: opts.alpha ?? 1,
      rot: opts.rot ?? (Math.random() * Math.PI * 2),
      vrot: opts.vrot ?? ((Math.random() - 0.5) * 3.5),
      drag: opts.drag ?? 0.96,
      life: opts.life || 0.75,
      maxLife: opts.life || 0.75,
      additive: opts.additive !== false,
    });
  }

  _spawnBurst(x, y, color, count, s = 1, vfxKey = 'star') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (42 + Math.random() * 155) * s;
      this._spawnVfxParticle({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18 * s,
        size: (16 + Math.random() * 24) * s,
        vfx: i % 3 === 0 ? 'star4' : vfxKey,
        color,
        life: 0.55 + Math.random() * 0.45,
        additive: true,
      });
    }
    // Luminous center lens flare flash!
    this._spawnVfxParticle({
      x, y, size: 78 * s, grow: 55 * s, vfx: 'flare', color, alpha: 0.9, rot: 0, vrot: 0, life: 0.35, additive: true,
    });
  }

  _spawnFirework() {
    const { cx, cy, R, s } = this.getPlanetGeom();
    const ang = Math.random() * Math.PI * 2;
    const dist = R * (1.52 + Math.random() * 0.68);
    const fx = cx + Math.cos(ang) * dist;
    const fy = cy + Math.sin(ang) * dist * 0.82;
    const palette = ['#ffe858', '#ff6496', '#58f2ff', '#78ff98', '#ffa238', '#d488ff'];
    const col = palette[Math.floor(Math.random() * palette.length)];

    // Center flash + glowing ring + 14 Kenney diamond star trails!
    this._spawnVfxParticle({ x: fx, y: fy, size: 95 * s, grow: 40 * s, vfx: 'flare', color: '#ffffff', alpha: 0.95, rot: 0, vrot: 0, life: 0.32 });
    this._spawnVfxParticle({ x: fx, y: fy, size: 42 * s, grow: 135 * s, vfx: 'light', color: col, alpha: 0.78, life: 0.62 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.12;
      const sp = (58 + Math.random() * 92) * s;
      this._spawnVfxParticle({
        x: fx, y: fy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        size: (18 + Math.random() * 14) * s,
        vfx: i % 2 === 0 ? 'star' : 'magic',
        color: i % 4 === 0 ? '#ffffff' : col,
        life: 0.78 + Math.random() * 0.4,
      });
    }
  }

  triggerPanelFlyIn(panelId) {
    const p = PANEL_MAP[panelId];
    if (!p) return;
    const idx = PANELS.filter((x) => x.side === p.side).findIndex((x) => x.id === panelId);
    const startX = p.side === 'left' ? 30 : this.W - 30;
    const startY = this.H * (0.14 + idx * 0.14);
    this.flyingIcons.push({ panelId, sx: startX, sy: startY, t: 0, dur: 0.36 });
  }

  triggerEventFx(evt, state = null) {
    const { cx, cy, R, s } = this.getPlanetGeom();
    if (this.skitDirector && state) this.skitDirector.onEvent(evt, state);
    if (evt.target && PANEL_MAP[evt.target]) {
      this.popAnim[evt.target] = { t: 0, dur: 0.62 };
      const pos = this.getAnchorPos(evt.target, 38 * s);
      const col = evt.type === 'max' ? '#ffe048'
        : (evt.type === 'mishap' ? '#ff6454'
          : (evt.type === 'beam' || evt.type === 'launch' ? '#fff078'
            : (evt.type === 'combo' || evt.type === 'transform' ? '#5ef2ff' : '#ffffff')));
      const tag = evt.type === 'max' ? '★ Lv.MAX! ★'
        : (evt.type === 'levelup' ? 'Lv.UP!'
          : (evt.type === 'mishap' ? '× 哎呀!'
            : (evt.type === 'beam' ? '★ 合體共振! ★'
              : (evt.type === 'launch' ? '★ 彗星昇空! ★'
                : (evt.type === 'transform' ? '★ 星球劇變! ★'
                  : (evt.type === 'combo' ? '✦ 連鎖進化!' : `＋${PANEL_MAP[evt.target].zh}`))))));
      const priority = evt.type === 'max' || evt.type === 'transform' || evt.type === 'beam' || evt.type === 'launch'
        ? 4 : (evt.type === 'mishap' ? 3 : (evt.type === 'combo' ? 2 : 1));
      const prev = this.popups.find((p) => p.panelId === evt.target);
      if (!prev || priority >= prev.priority) {
        this.popups = this.popups.filter((p) => p.panelId !== evt.target);
        this.popups.push({ panelId: evt.target, rise: 0, text: tag, color: col, life: 1.05, maxLife: 1.05, priority });
      }

      this._spawnBurst(pos.x, pos.y, col, evt.type === 'max' ? 14 : 7, s, evt.type === 'max' ? 'star' : 'magic');

      // Soft Kenney smoke puff + impact ring when placing any new panel!
      if (evt.type === 'place') {
        this.shockwaves.push({ x: pos.x, y: pos.y, r: 10 * s, maxR: 62 * s, color: '#ffffff', life: 0.42, maxLife: 0.42 });
        this.spawnEmote('idea', pos.x, pos.y - 26 * s, 1.15);
        for (let i = 0; i < 4; i++) {
          this._spawnVfxParticle({
            x: pos.x + (Math.random() - 0.5) * 16 * s,
            y: pos.y + (Math.random() - 0.5) * 16 * s,
            vx: (Math.random() - 0.5) * 45 * s, vy: (Math.random() - 0.5) * 45 * s,
            size: 28 * s, grow: 30 * s, vfx: 'cloud1', color: '#ffffff', alpha: 0.58, life: 0.52, additive: false,
          });
        }
      } else if (evt.type === 'max') {
        this.spawnEmote('stars', pos.x, pos.y - 28 * s, 1.35);
        this._spawnVfxParticle({ x: pos.x, y: pos.y, size: 110 * s, grow: 48 * s, vfx: 'rune1', color: '#ffe458', alpha: 0.85, vrot: 2.2, life: 0.65 });
      } else if (evt.type === 'mishap') {
        this.spawnEmote(state?.status?.[evt.target] === 'damaged' ? 'swirl' : 'drop', pos.x, pos.y - 28 * s, 1.45);
      } else if (evt.type === 'combo') {
        this.spawnEmote('music', pos.x, pos.y - 26 * s, 1.15);
      }

      if (evt.from && PANEL_MAP[evt.from]) {
        if (evt.type === 'beam') {
          this.beams.push({ fromId: evt.from, toId: evt.target, color: '#ffe868', life: 1.25, maxLife: 1.25 });
          this._spawnExplosion(pos.x, pos.y, 150 * s, 0.58);
          this._spawnVfxParticle({ x: pos.x, y: pos.y, size: 140 * s, grow: 70 * s, vfx: 'rune2', color: '#ffe878', alpha: 0.9, vrot: -2.4, life: 0.8 });
          this.spawnEmote('stars', pos.x, pos.y - 34 * s, 1.4);
          this.screenFlash = { alpha: 0.30, color: '#fff8c8' };
          this.shake = 11 * s;
          this._triggerCinematicFocus(
            1.12, (pos.x - cx) * 0.25, (pos.y - cy) * 0.25, 1.3,
            evt.target === 'cube' ? '🛸 飛碟合體 · 黃金守護機甲覺醒！'
              : (evt.target === 'egg' ? '🌳 玻璃溫室 · 奇蹟生命之樹綻放！' : '✨ 全星球能量同步共振！'),
            'CINEMATIC RESONANCE', '#ffe878'
          );
        } else if (evt.type === 'launch') {
          this.ballistics.push({ fromId: evt.from, t: 0, dur: 0.78 });
          this._spawnExplosion(pos.x, pos.y, 165 * s, 0.62);
          this.spawnEmote('alert', pos.x, pos.y - 32 * s, 1.25);
          this.shake = 14 * s;
          this._triggerCinematicFocus(1.10, -40 * s, -40 * s, 1.25, '☄️ 熔岩加農砲 · 火山彗星昇空！', 'VOLCANIC COMET IGNITION', '#ffa438');
        } else {
          this.arcs.push({ fromId: evt.from, toId: evt.target, color: col, life: 0.85, maxLife: 0.85 });
        }
      }
    }

    if (evt.type === 'slice' || evt.type === 'transform') {
      this.shake = 20 * s;
      if (evt.type === 'slice') this.sliceCutTimer = 0.85;
      const cfgMap = {
        volcano: { col: '#ff7828', vfx: 'flame', title: '🌋 地殼切開 · 熔岩地心覺醒！',   sub: 'MAGMA CORE REVEALED' },
        ocean:   { col: '#3cd8ff', vfx: 'light', title: '🌊 潮汐奇蹟 · 亞特蘭提斯深海！', sub: 'ATLANTIS CRYSTAL OCEAN' },
        ice:     { col: '#a8f4ff', vfx: 'star',  title: '❄️ 極光降臨 · 冰雪星辰國度！',   sub: 'AURORA ICE KINGDOM' },
        cyber:   { col: '#48ffea', vfx: 'spark', title: '🤖 系統同步 · 賽博機械星城！',   sub: 'CYBER MECH METROPOLIS' },
      };
      const cfg = cfgMap[evt.theme] || cfgMap.volcano;
      this.screenFlash = { alpha: 0.48, color: cfg.col };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.25, maxR: R * 2.85, color: cfg.col, life: 0.92, maxLife: 0.92 });
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.12, maxR: R * 2.15, color: '#ffffff', life: 0.68, maxLife: 0.68 });
      this._spawnExplosion(cx, cy, R * 1.95, 0.68);
      this._spawnVfxParticle({ x: cx, y: cy, size: R * 2.3, grow: R * 1.2, vfx: 'rune1', color: cfg.col, alpha: 0.85, vrot: 1.8, life: 0.88 });
      this._spawnVfxParticle({ x: cx, y: cy, size: R * 1.8, grow: R * 0.9, vfx: 'scorch', color: cfg.col, alpha: 0.78, life: 0.65 });
      this._spawnBurst(cx, cy, cfg.col, 24, s * 1.25, cfg.vfx);
      this._triggerCinematicFocus(1.14, 0, 0, 1.45, cfg.title, cfg.sub, cfg.col);
    }

    if (evt.type === 'ending') {
      this.shake = 10 * s;
      this.screenFlash = { alpha: 0.36, color: '#fffce0' };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.5, maxR: R * 2.8, color: '#ffe458', life: 1.0, maxLife: 1.0 });
      this._spawnVfxParticle({ x: cx, y: cy, size: R * 2.4, grow: R * 1.2, vfx: 'rune3', color: '#ffe878', alpha: 0.88, vrot: 1.2, life: 1.1 });
      this._triggerCinematicFocus(1.06, 0, 0, 1.8, '★ GRAND FINALE · ALL Lv.MAX 奇蹟誕生！ ★', 'GROW PLANET DX', '#ffe878');
      for (let i = 0; i < 8; i++) this._spawnFirework();
      // Celebratory Vector Emotes across the planet!
      const happyKeys = ['stars', 'heart', 'music', 'happy'];
      ['egg', 'hill', 'cube', 'ladder'].forEach((id, i) => {
        const p = this.getAnchorPos(id, 52 * s);
        this.spawnEmote(happyKeys[i % happyKeys.length], p.x, p.y, 1.8);
      });
    }
  }

  _emitLiveAmbientVfx(dt, state) {
    this.emitAccum += dt;
    if (this.emitAccum < 0.08) return;
    this.emitAccum = 0;

    const { cx, cy, R, s } = this.getPlanetGeom();

    // 1. Volcano Crater Volumetric Smoke & Lava Embers!
    if (state.flags.volcanoMode && state.levels.hill > 0) {
      const p = this.getAnchorPos('hill', (38 + state.levels.hill * 9) * s);
      this._spawnVfxParticle({
        x: p.x, y: p.y, vx: (Math.random() - 0.5) * 18 * s, vy: -32 * s,
        size: 24 * s, grow: 30 * s, vfx: 'smoke', color: '#ffd0b0', alpha: 0.36, life: 0.95, additive: false,
      });
      if (Math.random() < 0.55) {
        this._spawnVfxParticle({
          x: p.x, y: p.y, vx: (Math.random() - 0.5) * 32 * s, vy: -52 * s,
          size: 16 * s, vfx: 'fire', color: '#ff9628', alpha: 0.85, life: 0.65,
        });
      }
    }

    // 2. Steam Train Volumetric Chimney Smoke along 360° Track!
    if (state.flags.trainMode) {
      const trAng = state.flags.railroadMode ? (this.time * 0.68) : (-Math.PI * 0.72);
      const trR = R + 42 * s;
      const sx = cx + Math.cos(trAng) * trR;
      const sy = cy + Math.sin(trAng) * trR;
      this._spawnVfxParticle({
        x: sx, y: sy, vx: Math.cos(trAng) * 20 * s, vy: Math.sin(trAng) * 20 * s,
        size: 18 * s, grow: 26 * s, vfx: 'smoke', color: '#ffffff', alpha: 0.52, life: 0.85, additive: false,
      });
    }

    // 3. Fire-Phoenix Blazing Ember Feathers!
    if (state.flags.phoenixMode) {
      const p = this.getAnchorPos('egg', 52 * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 34 * s, y: p.y + (Math.random() - 0.5) * 24 * s,
        vx: (Math.random() - 0.5) * 26 * s, vy: -24 * s,
        size: 20 * s, vfx: 'fire', color: '#ffae30', alpha: 0.75, life: 0.58,
      });
    }

    // 4. Starlight Sleigh Shimmering Stardust Ribbon!
    if (state.flags.sleighMode) {
      const slA = this.time * 0.62 - 0.94;
      const slR = R + 42 * s;
      this._spawnVfxParticle({
        x: cx + Math.cos(slA) * slR, y: cy + Math.sin(slA) * slR,
        vx: (Math.random() - 0.5) * 14 * s, vy: (Math.random() - 0.5) * 14 * s,
        size: 22 * s, vfx: Math.random() < 0.5 ? 'star' : 'magic', color: '#ffe888', alpha: 0.88, life: 0.65,
      });
    }

    // 5. Cyber Starship Ion Wake!
    if (state.flags.starshipMode) {
      const stA = this.time * 0.88 - 1.34;
      const stR = R + 48 * s;
      this._spawnVfxParticle({
        x: cx + Math.cos(stA) * stR, y: cy + Math.sin(stA) * stR,
        size: 26 * s, grow: 14 * s, vfx: 'flare', color: '#4cf4ff', alpha: 0.82, life: 0.42,
      });
    }

    // 6. Biodome Life Tree Healing Motes!
    if (state.flags.biodomeMode) {
      const p = this.getAnchorPos('egg', 46 * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 32 * s, y: p.y + (Math.random() - 0.5) * 32 * s,
        vx: (Math.random() - 0.5) * 16 * s, vy: -22 * s,
        size: 18 * s, vfx: 'magic', color: '#7affb8', alpha: 0.82, life: 0.72,
      });
    }

    // 7. Periodic Twinkling Diamond Glints on Lv.MAX Structures!
    const maxed = PANELS.filter((p) => (state.levels[p.id] || 0) >= p.maxLv);
    if (maxed.length > 0 && Math.random() < 0.48) {
      const pick = maxed[Math.floor(Math.random() * maxed.length)];
      const p = this.getAnchorPos(pick.id, (32 + Math.random() * 24) * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 26 * s, y: p.y + (Math.random() - 0.5) * 26 * s,
        size: 22 * s, vfx: 'star', color: '#fff4a8', alpha: 0.9, vrot: 2.2, life: 0.52,
      });
    }
  }

  update(dt, state, rawDt = dt) {
    const vfxDt = Math.max(dt, Math.min(0.12, rawDt));
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - vfxDt * 28);
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - vfxDt * 1.45);

    // Smooth Cinematic Camera & Letterbox Spring
    if (this.camHoldTimer > 0) {
      this.camHoldTimer -= vfxDt;
      if (this.camHoldTimer <= 0) {
        this.camTargetZoom = 1.0;
        this.camTargetX = 0;
        this.camTargetY = 0;
        this.letterboxTarget = 0;
      }
    }
    this.camZoom += (this.camTargetZoom - this.camZoom) * Math.min(1, vfxDt * 5.2);
    this.camFocusX += (this.camTargetX - this.camFocusX) * Math.min(1, vfxDt * 5.2);
    this.camFocusY += (this.camTargetY - this.camFocusY) * Math.min(1, vfxDt * 5.2);
    this.letterbox += (this.letterboxTarget - this.letterbox) * Math.min(1, vfxDt * 6.5);

    if (this.banner) {
      this.banner.life -= vfxDt;
      if (this.banner.life <= 0) this.banner = null;
    }

    for (const k of ['volcano', 'ocean', 'ice', 'cyber']) {
      const tgt = state.flags.theme === k ? 1 : 0;
      this.themeBlend[k] += (tgt - this.themeBlend[k]) * Math.min(1, vfxDt * 4.2);
    }

    for (const k of Object.keys(this.popAnim)) {
      this.popAnim[k].t += vfxDt;
      if (this.popAnim[k].t >= this.popAnim[k].dur) delete this.popAnim[k];
    }
    for (const p of this.popups) { p.life -= vfxDt; p.rise += vfxDt * 24; }
    this.popups = this.popups.filter((p) => p.life > 0);
    for (const a of this.arcs) a.life -= vfxDt;
    this.arcs = this.arcs.filter((a) => a.life > 0);
    for (const b of this.beams) b.life -= vfxDt;
    this.beams = this.beams.filter((b) => b.life > 0);
    for (const sw of this.shockwaves) sw.life -= vfxDt;
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);
    for (const fl of this.flyingIcons) fl.t += vfxDt;
    this.flyingIcons = this.flyingIcons.filter((fl) => fl.t < fl.dur);
    for (const bl of this.ballistics) bl.t += vfxDt;
    this.ballistics = this.ballistics.filter((bl) => bl.t < bl.dur);

    // 9-Frame Animated Explosions, Vector Emotes, Orbiting Clouds & Shooting Stars
    if (this.sliceCutTimer > 0) this.sliceCutTimer = Math.max(0, this.sliceCutTimer - vfxDt);
    for (const ex of this.explosions) ex.t += vfxDt;
    this.explosions = this.explosions.filter((ex) => ex.t < ex.dur);
    for (const em of this.emoteBubbles) em.t += vfxDt;
    this.emoteBubbles = this.emoteBubbles.filter((em) => em.t < em.dur);
    for (const cl of this.orbitClouds) cl.angle += cl.speed * dt;

    this.meteorTimer -= vfxDt;
    if (this.meteorTimer <= 0) {
      this.meteorTimer = 2.6 + Math.random() * 3.4;
      this.meteors.push({
        x: this.W * (0.15 + Math.random() * 0.7),
        y: this.H * (0.04 + Math.random() * 0.22),
        vx: (260 + Math.random() * 200) * (Math.random() < 0.5 ? 1 : -1),
        vy: 120 + Math.random() * 90,
        t: 0, dur: 0.65 + Math.random() * 0.35,
      });
    }
    for (const m of this.meteors) { m.t += vfxDt; m.x += m.vx * vfxDt; m.y += m.vy * vfxDt; }
    this.meteors = this.meteors.filter((m) => m.t < m.dur);

    for (const pt of this.particles) {
      pt.life -= vfxDt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= pt.drag;
      pt.vy *= pt.drag;
      pt.size += pt.grow * dt;
      pt.rot += pt.vrot * dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    for (const c of this.colonists) {
      c.angle += c.speed * dt;
      c.phase += dt * 10;
    }

    this._emitLiveAmbientVfx(dt, state);
    if (this.skitDirector) this.skitDirector.update(vfxDt, state);

    const end = state.flags.ending;
    if (end && end !== 'good' && end !== 'partial' && Math.random() < dt * 2.2) {
      this._spawnFirework();
    }
  }

  // Elastic Disney/EYEZMAZE Squash-and-Stretch transform!
  _popSquash(id) {
    const p = this.popAnim[id];
    if (!p) return { sx: 1, sy: 1 };
    const x = p.t / p.dur;
    const wave = Math.sin(x * Math.PI * 2.6) * 0.28 * (1 - x);
    return { sx: 1 - wave * 0.65, sy: 1 + wave };
  }

  render(state) {
    const ctx = this.ctx;
    const { W, H } = this;
    const { cx, cy, R, s } = this.getPlanetGeom();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 1. Cross-Fading Painted Storybook HD Parallax Sky Backdrop!
    this._drawPaintedSky(ctx, W, H, cx, cy, R, s, state);

    // Apply Dynamic Cinematic Camera Zoom + Focus Pan + Shake to the Stage!
    ctx.save();
    ctx.translate(W * 0.5 - this.camFocusX, H * 0.5 - this.camFocusY);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-W * 0.5, -H * 0.5);
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // 2. Back Orbital Elements (Rainbow, Orbital Ring, Smiling Sun / Volcanic Comet / Aurora Moon!)
    this._drawBackOrbit(ctx, cx, cy, R, s, state);

    // 3. Back-mounted structures
    this._drawBackStructures(ctx, cx, cy, R, s, state);

    // 4. Hand-Illustrated 5-Theme Spherical Planet Globe
    this._drawPlanetSphere(ctx, cx, cy, R, s, state);

    // 5. Front-mounted structures & Orbiting Guardians/Vehicles + EYEZMAZE Inter-Block Skits!
    this._drawFrontStructures(ctx, cx, cy, R, s, state);
    this._drawOrbitingGuardians(ctx, cx, cy, R, s, state);
    if (this.skitDirector) this.skitDirector.render(ctx, s);

    // 6. HDR Additive Kenney CC0 VFX, Fly-In Icons, Beams, Ballistic Comet, Shockwaves & Popups
    this._drawFxOverlay(ctx, s);

    ctx.restore();

    // 7. Screen-Space Cinema Framing (Subtle Letterbox Bars, Sweeping Cutscene Title Banner & Flash!)
    this._drawCinemaOverlay(ctx, W, H, s);

    ctx.restore();
  }

  _drawBgCover(ctx, img, W, H, alpha, zoom = 1.04) {
    if (!img || alpha <= 0.01) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.max(W / iw, H / ih) * zoom;
    const dw = iw * scale, dh = ih * scale;
    const dx = (W - dw) * 0.5 + Math.sin(this.time * 0.22) * (W * 0.012);
    const dy = (H - dh) * 0.5 + Math.cos(this.time * 0.18) * (H * 0.010);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  _drawPaintedSky(ctx, W, H, cx, cy, R, s, state) {
    const th = state.flags.theme;
    const altTotal = Math.min(1, this.themeBlend.volcano + this.themeBlend.ocean + this.themeBlend.ice + this.themeBlend.cyber);
    const kenBurns = 1.045 + Math.sin(this.time * 0.25) * 0.015;

    // Fallback base fill
    ctx.fillStyle = '#182848';
    ctx.fillRect(0, 0, W, H);

    // Base Studio-Ghibli Peaceful Painted Sky Backdrop
    if (altTotal < 0.99) {
      this._drawBgCover(ctx, this._img(this.bgs, 'green'), W, H, 1 - altTotal, kenBurns);
      if (state.flags.ending === 'normal_max') {
        // Subtle twilight deepening when Normal Ending stars & fireworks ignite!
        ctx.fillStyle = 'rgba(18, 42, 92, 0.26)';
        ctx.fillRect(0, 0, W, H);
      }
    }

    // Smoothly cross-fade into Volcano / Ocean / Aurora Ice / Cyber Painted HD Backdrops!
    for (const k of ['volcano', 'ocean', 'ice', 'cyber']) {
      if (this.themeBlend[k] > 0.01) {
        this._drawBgCover(ctx, this._img(this.bgs, k), W, H, this.themeBlend[k], kenBurns);
      }
    }

    // Live Ambient Weather Layers Overlaid on Top of Painted Backdrops!
    if (th === 'ocean') {
      ctx.save();
      for (const b of this.ambientDrops) {
        const by = H - (((b.y + this.time * b.speed) % 1) * (H + 40));
        const bx = b.x * W + Math.sin(this.time * 2.2 + b.phase) * 14 * s;
        const br = (4 + b.size * 5) * s;
        ctx.strokeStyle = 'rgba(215, 252, 255, 0.58)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.26, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (th === 'ice') {
      // Extra live shimmering snowflakes & subtle animated aurora bloom!
      for (const sf of this.ambientDrops) {
        const sy = ((sf.y + this.time * sf.speed * 1.15) % 1) * H;
        const sx = sf.x * W + Math.sin(this.time * 1.8 + sf.phase) * 20 * s;
        this._drawVfx(ctx, 'star4', sx, sy, (10 + sf.size * 10) * s, '#dff8ff', 0.72, this.time + sf.phase, true);
      }
    } else if (th === 'cyber') {
      // Sweeping holographic cyan/magenta scan beams!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ang = this.time * (0.45 + i * 0.14) * (i % 2 === 0 ? 1 : -1) + i * 1.57;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(64, 244, 255, 0.18)' : 'rgba(255, 96, 224, 0.16)';
        ctx.lineWidth = 3.2 * s;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * W, cy + Math.sin(ang) * W);
        ctx.stroke();
      }
      ctx.restore();
    } else if (th === 'volcano') {
      for (const em of this.ambientDrops) {
        const ey = H - (((em.y + this.time * em.speed * 1.35) % 1) * H);
        const ex = em.x * W + Math.sin(this.time * 2.5 + em.phase) * 18 * s;
        this._drawVfx(ctx, 'ring', ex, ey, (10 + em.size * 10) * s, '#ffaa44', 0.72, 0, true);
      }
    }

    // Deep-Space Shooting Star Meteors streaking across the painted sky!
    for (const m of this.meteors) {
      const mp = m.t / m.dur;
      const ma = Math.sin(mp * Math.PI);
      const ang = Math.atan2(m.vy, m.vx) + Math.PI * 0.5;
      this._drawVfx(ctx, 'streak', m.x, m.y, 110 * s, '#fff4cc', 0.85 * ma, ang, true);
      this._drawVfx(ctx, 'star4', m.x, m.y, 28 * s, '#ffffff', 0.95 * ma, m.t * 8, true);
    }

    // Soft glowing atmosphere halo behind planet for razor-sharp foreground/background separation!
    const auraCol = th === 'volcano' ? '#ff7828'
      : (th === 'ocean' ? '#48e8ff'
        : (th === 'ice' ? '#9ef4ff'
          : (th === 'cyber' ? '#48f8ff' : '#fff8cc')));
    this._drawVfx(ctx, 'ring', cx, cy, R * 3.85, auraCol, th === 'green' ? 0.34 : 0.44, 0, true);
    if (state.flags.ending && state.flags.ending !== 'partial' && state.flags.ending !== 'good') {
      this._drawVfx(ctx, 'rune1', cx, cy, R * 3.45, auraCol, 0.28, this.time * 0.22, true);
    }
  }

  _drawBackOrbit(ctx, cx, cy, R, s, state) {
    const th = state.flags.theme;

    // 1. Radiant Rainbow Arc
    if ((state.flags.waterFlowing && state.levels.ball >= 3 && th === 'green') || th === 'ocean') {
      const rbColors = ['#ff5964', '#ff9f1c', '#ffe66d', '#4ce07a', '#3cc6f4', '#8e6cff'];
      ctx.save();
      ctx.globalAlpha = state.flags.ending ? 0.72 : 0.46;
      rbColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.6 * s;
        ctx.beginPath();
        ctx.arc(cx, cy + R * 0.08, R * 1.66 - i * 4.6 * s, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 2. Luminous Orbital Ring
    if (state.levels.gear >= 3 || th !== 'green') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = th === 'volcano' ? 'rgba(255, 168, 64, 0.62)'
        : (th === 'ocean' ? 'rgba(116, 244, 255, 0.58)'
          : (th === 'ice' ? 'rgba(204, 246, 255, 0.68)'
            : (th === 'cyber' ? 'rgba(64, 248, 255, 0.78)' : 'rgba(255, 236, 138, 0.58)')));
      ctx.lineWidth = (th === 'cyber' ? 4.2 : 3.2) * s;
      if (th === 'cyber') {
        ctx.setLineDash([16 * s, 8 * s]);
        ctx.lineDashOffset = -this.time * 42 * s;
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.84, R * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 3. Orbiting Sun / Volcanic Comet Sun / Glowing Aurora Moon with HDR Kenney Lens Flare!
    const ballLv = state.levels.ball;
    if (ballLv > 0) {
      const sq = this._popSquash('ball');
      const orbitR = R * (1.32 + Math.min(ballLv, 4) * 0.16);
      const ang = -Math.PI * 0.725 + Math.sin(this.time * 0.65) * 0.05;
      const bx = cx + Math.cos(ang) * orbitR;
      const by = cy + Math.sin(ang) * orbitR;
      const size = (44 + ballLv * 12) * s;

      // HDR Kenney additive sun bloom & subtle anamorphic flare!
      const flareCol = th === 'ice' ? '#a8f0ff' : (state.flags.cometLaunched ? '#ff8828' : '#ffe878');
      this._drawVfx(ctx, 'ring', bx, by, size * 2.2, flareCol, 0.55, 0, true);
      this._drawVfx(ctx, 'flare', bx, by, size * 2.0, flareCol, 0.42 + Math.sin(this.time * 3) * 0.1, 0, true);

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(sq.sx, sq.sy);
      if (state.flags.cometLaunched) {
        const pulse = 1 + Math.sin(this.time * 6) * 0.05;
        ctx.scale(pulse, pulse);
        this._drawSpr(ctx, 'comet_sun', size * 1.38, 0, true);
      } else if (th === 'ice') {
        // Painterly Luminous Storybook Aurora Moon with soft lunar maria & silver rim!
        const mr = size * 0.44;
        this._drawVfx(ctx, 'light', 0, 0, mr * 4.2, '#9ceeff', 0.48, 0, true);
        const mg = ctx.createRadialGradient(-mr * 0.28, -mr * 0.28, mr * 0.08, 0, 0, mr);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.58, '#e4f7ff');
        mg.addColorStop(0.88, '#a6d8f6');
        mg.addColorStop(1, '#7ab4dc');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(0, 0, mr, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, mr, 0, Math.PI * 2); ctx.clip();
        // Soft painterly lunar seas & craters
        ctx.fillStyle = 'rgba(110, 168, 212, 0.26)';
        ctx.beginPath(); ctx.ellipse(-mr * 0.24, -mr * 0.12, mr * 0.26, mr * 0.19, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(mr * 0.26, mr * 0.22, mr * 0.22, mr * 0.16, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(128, 186, 226, 0.34)';
        ctx.beginPath(); ctx.arc(-mr * 0.16, mr * 0.28, mr * 0.10, 0, Math.PI * 2); ctx.arc(mr * 0.18, -mr * 0.22, mr * 0.08, 0, Math.PI * 2); ctx.fill();
        // Crescent silver rim highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.arc(-mr * 0.05, -mr * 0.05, mr * 0.94, Math.PI * 0.82, Math.PI * 1.68); ctx.stroke();
        ctx.restore();
      } else {
        const pulse = 1 + Math.sin(this.time * 3.5) * 0.04;
        ctx.scale(pulse, pulse);
        this._drawSpr(ctx, 'sun', size * 1.18, 0, true);
      }
      ctx.restore();
    }
  }

  _drawPlanetSphere(ctx, cx, cy, R, s, state) {
    const th = state.flags.theme;
    const water = state.flags.waterFlowing;

    ctx.save();
    ctx.translate(cx, cy);

    // Soft floating ambient drop shadow
    ctx.fillStyle = 'rgba(8, 16, 32, 0.22)';
    ctx.beginPath(); ctx.ellipse(0, R * 1.14, R * 0.68, R * 0.11, 0, 0, Math.PI * 2); ctx.fill();

    const diam = R * 2.06;
    const greenImg = this._img(this.sprites, 'planet_green');
    const altTotal = Math.min(1, this.themeBlend.volcano + this.themeBlend.ocean + this.themeBlend.ice + this.themeBlend.cyber);

    if (altTotal < 0.99 && greenImg) {
      ctx.save();
      ctx.globalAlpha = 1 - altTotal;
      ctx.drawImage(greenImg, -diam * 0.5, -diam * 0.5, diam, diam);
      if (state.flags.volcanoMode && this.themeBlend.volcano < 0.1) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(185, 65, 24, 0.25)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (water && th === 'green' && !state.flags.volcanoMode && altTotal < 0.2) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.clip();
      const rw = (9 + state.levels.pipe * 3.5) * s;
      ctx.strokeStyle = 'rgba(54, 188, 246, 0.88)';
      ctx.lineWidth = rw; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82); ctx.stroke();
      ctx.strokeStyle = 'rgba(225, 250, 255, 0.85)';
      ctx.lineWidth = rw * 0.24; ctx.setLineDash([11 * s, 9 * s]); ctx.lineDashOffset = -this.time * 28 * s;
      ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.84, -Math.PI * 0.22, Math.PI * 0.82); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const specialMap = [
      ['volcano', 'planet_sliced'],
      ['ocean',   'planet_ocean'],
      ['ice',     'planet_ice'],
      ['cyber',   'planet_cyber'],
    ];
    for (const [k, sprKey] of specialMap) {
      const a = this.themeBlend[k];
      const im = this._img(this.sprites, sprKey);
      if (a > 0.02 && im) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.drawImage(im, -diam * 0.5, -diam * 0.5, diam, diam);
        if (k === 'volcano') {
          this._drawVfx(ctx, 'ring', R * 0.14, -R * 0.14, R * 1.35, '#ffaa38', 0.42 + Math.sin(this.time * 5.2) * 0.15, 0, true);
        }
        ctx.restore();
      }
    }

    // 360° Equatorial Tracks
    if (state.flags.railroadMode) {
      const trR = R + 6.5 * s;
      ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 8.5 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#9c6838'; ctx.lineWidth = 6.5 * s; ctx.setLineDash([4.5 * s, 5.5 * s]);
      ctx.beginPath(); ctx.arc(0, 0, trR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#e8f0fa'; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, 0, trR + 2.2 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, trR - 2.2 * s, 0, Math.PI * 2); ctx.stroke();
    } else if (state.flags.sleighMode) {
      ctx.strokeStyle = 'rgba(180, 245, 255, 0.72)'; ctx.lineWidth = 3.2 * s;
      ctx.setLineDash([10 * s, 6 * s]); ctx.lineDashOffset = -this.time * 32 * s;
      ctx.beginPath(); ctx.arc(0, 0, R + 32 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (state.flags.starshipMode) {
      ctx.strokeStyle = 'rgba(64, 244, 255, 0.72)'; ctx.lineWidth = 3 * s;
      ctx.setLineDash([14 * s, 8 * s]); ctx.lineDashOffset = -this.time * 48 * s;
      ctx.beginPath(); ctx.arc(0, 0, R + 36 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    // HD Spherical Atmospheric Fresnel Rim-Light & Sunlit Specular Gloss!
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R * 1.01, 0, Math.PI * 2); ctx.clip();
    const specG = ctx.createRadialGradient(-R * 0.42, -R * 0.44, R * 0.06, -R * 0.15, -R * 0.15, R * 1.15);
    specG.addColorStop(0, 'rgba(255, 255, 245, 0.28)');
    specG.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    specG.addColorStop(0.82, 'rgba(10, 22, 48, 0.08)');
    specG.addColorStop(1, 'rgba(8, 16, 40, 0.30)');
    ctx.fillStyle = specG;
    ctx.fillRect(-R * 1.05, -R * 1.05, R * 2.1, R * 2.1);
    ctx.restore();

    // Subtle Crisp Outer Fresnel Rim Glow
    const rimCol = th === 'volcano' ? 'rgba(255, 146, 62, 0.55)'
      : (th === 'ocean' ? 'rgba(100, 242, 255, 0.55)'
        : (th === 'ice' ? 'rgba(196, 248, 255, 0.62)'
          : (th === 'cyber' ? 'rgba(72, 250, 255, 0.62)' : 'rgba(255, 250, 200, 0.48)')));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.01, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Soft Volumetric Orbiting CC0 Cloud Puffs gliding gracefully around the globe!
    const cloudCol = th === 'volcano' ? '#ffbfa0' : (th === 'ocean' ? '#c8f8ff' : (th === 'ice' ? '#e8fbff' : (th === 'cyber' ? '#a2f6ff' : '#ffffff')));
    for (const cl of this.orbitClouds) {
      const clX = Math.cos(cl.angle) * (R * cl.dist);
      const clY = Math.sin(cl.angle) * (R * cl.dist * 0.46) - R * 0.14;
      this._drawVfx(ctx, cl.key, clX, clY, 64 * cl.scale * s, cloudCol, th === 'green' ? 0.28 : 0.22, cl.angle * 0.4, false);
    }

    ctx.restore();
  }

  _atSurface(ctx, cx, cy, r, id, fn) {
    const ang = PANEL_ANGLES[id] ?? -Math.PI * 0.5;
    const sq = this._popSquash(id);
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    ctx.rotate(ang + Math.PI * 0.5);
    ctx.scale(sq.sx, sq.sy);
    // Subtle ground contact shadow right where structure meets the globe!
    ctx.fillStyle = 'rgba(12, 18, 28, 0.24)';
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    fn();
    ctx.restore();
  }

  _drawBackStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;
    const th = state.flags.theme;

    // 1. LADDER -> Space Elevator + Docked UFO with HDR Tractor Beam & Lens Flare!
    if (lv('ladder') > 0 && !state.flags.railroadMode) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'ladder', () => {
        const L = lv('ladder');
        const h = (20 + L * 12.5) * s;
        const w = (L >= 5 ? 16 : 14) * s;
        const railCol = th === 'ice' ? '#c8f4ff' : (th === 'cyber' ? '#58f2ff' : (L >= 5 ? '#d8ecff' : '#a86c34'));
        ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 5.5 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 0.5, -h); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, -h); ctx.stroke();
        ctx.strokeStyle = railCol; ctx.lineWidth = 3.2 * s;
        ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(-w * 0.5, -h); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, -h); ctx.stroke();
        const rungs = Math.max(3, Math.floor(h / (12 * s)));
        for (let i = 1; i <= rungs; i++) {
          const ry = -i * (h / (rungs + 0.5));
          ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 3.6 * s;
          ctx.beginPath(); ctx.moveTo(-w * 0.5, ry); ctx.lineTo(w * 0.5, ry); ctx.stroke();
          ctx.strokeStyle = L >= 5 ? '#66e0ff' : '#dfa65e'; ctx.lineWidth = 2.0 * s;
          ctx.beginPath(); ctx.moveTo(-w * 0.5, ry); ctx.lineTo(w * 0.5, ry); ctx.stroke();
        }
        if (L >= 2) {
          // Animated Gliding Illuminated Glass Space Elevator Capsule!
          const podP = (Math.sin(this.time * 2.1) + 1) * 0.5;
          const podY = -10 * s - podP * Math.max(8 * s, h - 22 * s);
          this._drawVfx(ctx, 'flare', 0, podY, 34 * s, '#6ef4ff', 0.68, 0, true);
          ctx.fillStyle = '#e8fbff'; ctx.strokeStyle = '#244868'; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.roundRect(-8.5 * s, podY - 6 * s, 17 * s, 12 * s, 4 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe868';
          ctx.fillRect(-5 * s, podY - 2.5 * s, 4 * s, 5 * s); ctx.fillRect(1 * s, podY - 2.5 * s, 4 * s, 5 * s);
        }
        if (L >= 5) {
          ctx.fillStyle = '#fff5d8'; ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.roundRect(-20 * s, -h - 8 * s, 40 * s, 10 * s, 5 * s); ctx.fill(); ctx.stroke();
          // Blinking Runway Docking Lights
          const blink = Math.sin(this.time * 8) > 0;
          ctx.fillStyle = blink ? '#ff4868' : '#58f2ff';
          ctx.beginPath(); ctx.arc(-16 * s, -h - 3 * s, 2.6 * s, 0, Math.PI * 2); ctx.arc(16 * s, -h - 3 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
          if (state.flags.ufoDocked) {
            const bob = Math.sin(this.time * 4.2) * 5 * s;
            this._drawVfx(ctx, 'rune1', 0, -h - 14 * s, 72 * s, '#6ef4ff', 0.55, this.time * 1.4, true);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const beamG = ctx.createLinearGradient(0, -h - 16 * s, 0, -h + 24 * s);
            beamG.addColorStop(0, 'rgba(110, 245, 255, 0.52)');
            beamG.addColorStop(1, 'rgba(110, 245, 255, 0)');
            ctx.fillStyle = beamG;
            ctx.beginPath();
            ctx.moveTo(-14 * s, -h - 14 * s + bob); ctx.lineTo(14 * s, -h - 14 * s + bob);
            ctx.lineTo(32 * s, -h + 24 * s); ctx.lineTo(-32 * s, -h + 24 * s);
            ctx.closePath(); ctx.fill();
            ctx.restore();
            this._drawVfx(ctx, 'flare', 0, -h - 30 * s + bob, 90 * s, '#6ef4ff', 0.65, 0, true);
            this._drawSpr(ctx, 'ufo', 52 * s, -h - 8 * s + bob, false);
          }
        }
      });
    }

    // 2. PIPE
    if (lv('pipe') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'pipe', () => {
        const L = lv('pipe');
        const h = (34 + L * 9) * s;
        this._drawSpr(ctx, 'pipe', h, 4 * s, false);
        if (state.flags.waterFlowing || state.flags.volcanoMode || th === 'ocean' || th === 'ice') {
          const dropCol = state.flags.volcanoMode ? '#ff8828' : (th === 'ice' ? '#d8f8ff' : '#7ae4ff');
          this._drawVfx(ctx, 'magic', 0, -h * 0.92, 34 * s, dropCol, 0.55, this.time * 3, true);
        }
      });
    }

    // 3. PROPELLER (Actively Spinning 4-Blade 3D Rotor + Kenney Twirl & Lightning Sparks!)
    if (lv('propeller') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'propeller', () => {
        const L = lv('propeller');
        const dmg = state.status.propeller === 'damaged';
        const h = (38 + L * 10) * s;
        ctx.save();
        if (dmg) ctx.rotate(0.45);
        else ctx.rotate(Math.sin(this.time * (L >= 4 ? 14 : 6)) * 0.03);
        if (!dmg && L >= 3) {
          const wCol = state.flags.fireTornado ? '#ff9238' : '#7aeaff';
          this._drawVfx(ctx, 'twirl', 0, -h * 0.66, h * 1.25, wCol, 0.58, this.time * 8, true);
        }
        this._drawSpr(ctx, 'windmill', h, 4 * s, false);
        // Live Spinning Crisp Turbine Rotor + Flashing Beacon Hub!
        if (!dmg) {
          ctx.save();
          ctx.translate(0, -h * 0.65);
          ctx.rotate(this.time * (3.5 + L * 1.8));
          for (let bi = 0; bi < 4; bi++) {
            ctx.rotate(Math.PI * 0.5);
            ctx.fillStyle = bi % 2 === 0 ? 'rgba(255,255,255,0.86)' : 'rgba(255,108,82,0.82)';
            ctx.strokeStyle = '#382418'; ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.quadraticCurveTo(6 * s, -h * 0.16, 1.5 * s, -h * 0.34);
            ctx.lineTo(-2.5 * s, -h * 0.30); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = Math.sin(this.time * 10) > 0 ? '#ffe858' : '#ff4858';
          ctx.beginPath(); ctx.arc(0, 0, 3.8 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (!dmg && state.flags.powerLinked && Math.sin(this.time * 18) > 0.5) {
          this._drawVfx(ctx, 'spark', 0, -h * 0.62, 46 * s, '#fff078', 0.88, Math.sin(this.time * 9), true);
        }
        ctx.restore();
      });
    }

    // 4. TORNADO (Multi-Tier Counter-Rotating Vortex Rings + Debris!)
    if (lv('tornado') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'tornado', () => {
        const L = lv('tornado');
        const h = (40 + L * 11) * s;
        ctx.save();
        ctx.translate(Math.sin(this.time * 9) * 3.5 * s, 0);
        const tCol = state.flags.fireTornado ? '#ff7828' : '#9ceeff';
        this._drawVfx(ctx, 'twirl', 0, -h * 0.55, h * 1.25, tCol, state.flags.fireTornado ? 0.78 : 0.48, -this.time * 7, true);
        this._drawVfx(ctx, 'shockring', 0, -h * 0.82, h * 0.78, tCol, 0.48, this.time * 4, true);
        this._drawSpr(ctx, 'tornado', h, 4 * s, false);
        ctx.restore();
      });
    }

    // 5. GEAR (Interlocking 3-Gear Steampunk Clockwork Assembly!)
    if (lv('gear') > 0) {
      this._atSurface(ctx, cx, cy, R + 8 * s, 'gear', () => {
        const L = lv('gear');
        const size = (36 + L * 9) * s;
        const spd = L >= 4 ? 2.6 : 1.1;
        // Two meshing counter-rotating brass satellite cogwheels!
        if (L >= 2) {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * size * 0.44, -size * (side < 0 ? 0.14 : 0.56));
            ctx.rotate(-this.time * spd * 1.45 + side);
            this._drawSpr(ctx, 'gear', size * 0.54, 0, true);
            ctx.restore();
          }
        }
        ctx.save();
        ctx.translate(0, -size * 0.35);
        ctx.rotate(this.time * spd);
        this._drawSpr(ctx, 'gear', size, 0, true);
        ctx.restore();
      });
    }

    // 6. PLATE (Scanning Radar Fan Cone + Pulsing Uplink Rings!)
    if (lv('plate') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'plate', () => {
        const L = lv('plate');
        const h = (38 + L * 10) * s;
        ctx.save();
        ctx.rotate(Math.sin(this.time * 2.2) * 0.16);
        if (L >= 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const rg = ctx.createLinearGradient(0, -h * 0.86, 0, -h * 2.1);
          rg.addColorStop(0, 'rgba(92, 244, 255, 0.46)'); rg.addColorStop(1, 'rgba(92, 244, 255, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(4 * s, -h * 0.86); ctx.lineTo(-28 * s, -h * 2.1); ctx.lineTo(36 * s, -h * 2.1);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        this._drawSpr(ctx, 'dish', h, 4 * s, false);
        if (L >= 2) {
          this._drawVfx(ctx, 'flare', 4 * s, -h * 0.86, 46 * s, '#6ef4ff', 0.72, 0, true);
          const ph = (this.time * 1.4) % 1;
          this._drawVfx(ctx, 'shockring', 4 * s, -h * 0.95 - ph * 34 * s, (22 + ph * 48) * s, '#6ef4ff', 0.78 * (1 - ph), 0, true);
        }
        ctx.restore();
      });
    }

    // 7. SCREW (Blazing CC0 Supersonic Jet Exhaust Cone!)
    if (lv('screw') > 0) {
      this._atSurface(ctx, cx, cy, R - 4 * s, 'screw', () => {
        const L = lv('screw');
        const h = (36 + L * 9.5) * s;
        if (L >= 2) {
          const jCol = th === 'volcano' ? '#ff7a28' : '#58ecff';
          const flicker = 0.88 + Math.sin(this.time * 28) * 0.14;
          this._drawVfx(ctx, 'jet', 0, -h * 1.18, (46 + L * 12) * s * flicker, jCol, 0.9, 0, true);
          this._drawVfx(ctx, 'muzzle', 0, -h * 0.95, (32 + L * 7) * s, '#ffffff', 0.72, 0, true);
        }
        this._drawSpr(ctx, 'screw', h, 4 * s, false);
      });
    }
  }

  _drawFrontStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;

    // 1. HILL -> Snow Mountain / Volcano / Atlantis Crystal Palace / Frosted Ice Castle!
    if (lv('hill') > 0) {
      this._atSurface(ctx, cx, cy, R - 8 * s, 'hill', () => {
        const L = lv('hill');
        const h = (44 + L * 12) * s;
        if (state.flags.atlantisMode) {
          this._drawVfx(ctx, 'ring', 0, -h * 0.55, h * 1.45, '#58f2ff', 0.48, 0, true);
          this._drawSpr(ctx, 'atlantis', h * 1.08, 6 * s, false);
        } else if (state.flags.iceCastleMode) {
          this._drawVfx(ctx, 'flare', 0, -h * 0.92, h * 1.1, '#a8f4ff', 0.65, 0, true);
          this._drawSpr(ctx, 'ice_castle', h * 1.12, 6 * s, false);
        } else if (state.flags.volcanoMode) {
          this._drawVfx(ctx, 'ring', 0, -h * 0.82, h * 1.1, '#ff7828', 0.52, 0, true);
          this._drawSpr(ctx, 'volcano', h * 1.05, 6 * s, false);
        } else {
          this._drawSpr(ctx, 'mountain_max', h, 6 * s, false);
          if (state.flags.waterFlowing) {
            this._drawVfx(ctx, 'magic', 4 * s, -12 * s, 28 * s, '#96f0ff', 0.55, this.time * 2, true);
          }
        }
      });
    }

    // 2. EGG -> Egg / Chick -> Village / Fire-Phoenix / Biodome Tree of Life!
    if (lv('egg') > 0 && !state.flags.whaleMode) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'egg', () => {
        const L = lv('egg');
        if (state.flags.biodomeMode) {
          this._drawVfx(ctx, 'ring', 0, -46 * s, 128 * s, '#6effb0', 0.55, 0, true);
          this._drawSpr(ctx, 'biodome', 92 * s, 5 * s, false);
        } else if (state.flags.phoenixMode) {
          const hover = Math.sin(this.time * 3.8) * 7 * s;
          const flap = 1 + Math.sin(this.time * 10) * 0.06;
          ctx.save();
          ctx.translate(0, -18 * s + hover);
          ctx.scale(flap, 2 - flap);
          this._drawVfx(ctx, 'ring', 0, -42 * s, 130 * s, '#ff9828', 0.58, 0, true);
          this._drawVfx(ctx, 'flare', 0, -48 * s, 110 * s, '#ffe468', 0.45, 0, true);
          this._drawSpr(ctx, 'phoenix', 86 * s, 0, false);
          ctx.restore();
        } else if (L === 1) {
          const sh = state.status.egg === 'chilly' ? Math.sin(this.time * 32) * 2.5 * s : 0;
          ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = '#5c3c1e'; ctx.lineWidth = 2.6 * s;
          ctx.beginPath(); ctx.ellipse(sh, -15 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0b878';
          ctx.beginPath(); ctx.arc(sh - 4 * s, -18 * s, 2.5 * s, 0, Math.PI * 2); ctx.arc(sh + 4 * s, -11 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
        } else if (L === 2) {
          const hop = Math.abs(Math.sin(this.time * 8)) * 5 * s;
          ctx.fillStyle = '#ffe048'; ctx.strokeStyle = '#5c3810'; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.arc(0, -13 * s - hop, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#181410'; ctx.beginPath(); ctx.arc(4 * s, -15 * s - hop, 1.8 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff7e18'; ctx.beginPath(); ctx.moveTo(10 * s, -14 * s - hop); ctx.lineTo(16 * s, -11 * s - hop); ctx.lineTo(10 * s, -9 * s - hop); ctx.closePath(); ctx.fill();
        } else {
          this._drawSpr(ctx, 'village', (44 + L * 9) * s, 6 * s, false);
        }
      });
    }

    // 3. CUBE -> Silver Robot / Golden Winged Star-Guardian Mecha with Flapping Energy Wings & Reactor!
    if (lv('cube') > 0 && !state.flags.trainMode && !state.flags.subMode && !state.flags.sleighMode && !state.flags.starshipMode) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'cube', () => {
        const L = lv('cube');
        const gold = state.flags.mechaCombined;
        const bob = Math.sin(this.time * 4.5) * 3 * s;
        ctx.save();
        ctx.translate(0, bob);
        if (gold) {
          const wFlap = Math.sin(this.time * 7) * 0.22;
          this._drawVfx(ctx, 'rune1', 0, -56 * s, 138 * s, '#ffe458', 0.45, this.time * 1.1, true);
          this._drawVfx(ctx, 'slash', -32 * s, -62 * s, 68 * s, '#ffdc48', 0.72, -0.7 + wFlap, true);
          this._drawVfx(ctx, 'slash', 32 * s, -62 * s, 68 * s, '#ffdc48', 0.72, 0.7 - wFlap, true);
          this._drawVfx(ctx, 'ring', 0, -52 * s, 145 * s, '#ffe458', 0.56, 0, true);
          this._drawSpr(ctx, 'mecha_gold', 98 * s, 5 * s, false);
          // Pulsing Golden Chest Arc Reactor!
          this._drawVfx(ctx, 'flare', 0, -52 * s, (42 + Math.sin(this.time * 9) * 10) * s, '#6ef6ff', 0.82, 0, true);
        } else {
          if (L <= 2) this._drawVfx(ctx, 'rune2', 0, -28 * s, 68 * s, '#6ef4ff', 0.45, this.time * 2, true);
          this._drawSpr(ctx, 'robot_silver', (38 + L * 10) * s, 5 * s, false);
          // Blinking Cyan Robot Visor Eye!
          if (L >= 3 && Math.sin(this.time * 6) > -0.6) {
            this._drawVfx(ctx, 'flare', 0, -(26 + L * 6) * s, 24 * s, '#68f2ff', 0.78, 0, true);
          }
        }
        ctx.restore();
      });
    }

    // 4. SCREEN -> Retro Star TV Monitor & Rotating Holographic Galaxy Projection!
    if (lv('screen') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'screen', () => {
        const L = lv('screen');
        const h = (36 + L * 9) * s;
        const nopow = state.status.screen === 'nopower';
        if (!nopow && L >= 3) {
          const holoCol = state.flags.theme === 'volcano' ? '#ff9c38' : '#5ef4ff';
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = state.flags.theme === 'volcano' ? 'rgba(255, 148, 48, 0.34)' : 'rgba(96, 238, 255, 0.36)';
          ctx.beginPath();
          ctx.moveTo(-16 * s, -h * 0.72); ctx.lineTo(16 * s, -h * 0.72);
          ctx.lineTo(40 * s, -h * 1.62); ctx.lineTo(-40 * s, -h * 1.62);
          ctx.closePath(); ctx.fill();
          ctx.restore();
          this._drawVfx(ctx, 'rune1', 0, -h * 1.25, 54 * s, holoCol, 0.82, this.time * 1.8, true);
          this._drawVfx(ctx, 'star', 0, -h * 1.25, 34 * s, '#fff296', 0.88, -this.time * 2.4, true);
        }
        ctx.save();
        if (nopow) ctx.filter = 'grayscale(0.85) brightness(0.75)';
        this._drawSpr(ctx, 'tv_dome', h, 4 * s, false);
        ctx.restore();
      });
    }
  }

  _drawOrbitingGuardians(ctx, cx, cy, R, s, state) {
    // 1. White EYEZMAZE "Onky" Mascots bouncing with squash-and-stretch!
    const eggLv = state.levels.egg;
    if (eggLv >= 2 && (state.flags.theme === 'green' || state.flags.theme === 'ice') && !state.flags.phoenixMode) {
      const count = Math.min(5, eggLv);
      const celebrate = Boolean(state.flags.ending && state.flags.ending !== 'good' && state.flags.ending !== 'partial');
      for (let i = 0; i < count; i++) {
        const c = this.colonists[i];
        const phase = celebrate ? this.time * 9 + i : c.phase;
        const hop = Math.abs(Math.sin(phase)) * (celebrate ? 10 : 3.5) * s;
        const sqY = 1 + Math.sin(phase * 2) * 0.08;
        ctx.save();
        ctx.translate(cx + Math.cos(c.angle) * (R - 2 * s + hop), cy + Math.sin(c.angle) * (R - 2 * s + hop));
        ctx.rotate(c.angle + Math.PI * 0.5);
        ctx.scale((c.speed < 0 ? -1 : 1) * (2 - sqY), sqY);
        this._drawSpr(ctx, 'mascot', (celebrate ? 34 : 28) * s, 2 * s, false);
        ctx.restore();
      }
    }

    // 2. 🌋 VOLCANO: Steam Locomotive on 360° Railroad!
    if (state.flags.trainMode) {
      const trAng = state.flags.railroadMode ? (this.time * 0.68) : (-Math.PI * 0.72);
      const trR = R + 6 * s;
      if (state.flags.railroadMode) {
        for (let ci = 2; ci >= 1; ci--) {
          const a = trAng - ci * 0.30;
          ctx.save();
          ctx.translate(cx + Math.cos(a) * trR, cy + Math.sin(a) * trR);
          ctx.rotate(a + Math.PI * 0.5);
          ctx.fillStyle = ci === 1 ? '#f0a830' : '#4aa8d8';
          ctx.strokeStyle = '#361f10'; ctx.lineWidth = 2.4 * s;
          ctx.beginPath(); ctx.roundRect(-14 * s, -22 * s, 28 * s, 17 * s, 4 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff8c8';
          ctx.fillRect(-9 * s, -18 * s, 6 * s, 6 * s); ctx.fillRect(3 * s, -18 * s, 6 * s, 6 * s);
          ctx.fillStyle = '#3a3430';
          ctx.beginPath(); ctx.arc(-7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.arc(7 * s, -3 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.translate(cx + Math.cos(trAng) * trR, cy + Math.sin(trAng) * trR);
      ctx.rotate(trAng + Math.PI * 0.5);
      const bob = Math.sin(this.time * 18) * 1.4 * s;
      ctx.translate(0, bob);
      this._drawSpr(ctx, 'train', 52 * s, 4 * s, false);
      ctx.restore();
    }

    // 3. 🌊 OCEAN: Guardian Blue Whale & Brass Submarine!
    if (state.flags.whaleMode) {
      const wa = this.time * 0.42 + 0.3;
      const wr = R + 12 * s + Math.sin(this.time * 2.5) * 6 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(wa) * wr, cy + Math.sin(wa) * wr);
      ctx.rotate(wa + Math.PI * 0.5);
      this._drawVfx(ctx, 'magic', 6 * s, -54 * s, 34 * s, '#9ef4ff', 0.65, this.time * 3, true);
      this._drawSpr(ctx, 'whale', 64 * s, 6 * s, false);
      ctx.restore();
    }
    if (state.flags.subMode) {
      const sa = this.time * 0.56 + Math.PI;
      const sr = R + 14 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr);
      ctx.rotate(sa + Math.PI * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const hg = ctx.createLinearGradient(22 * s, -22 * s, 84 * s, -22 * s);
      hg.addColorStop(0, 'rgba(255, 248, 165, 0.52)'); hg.addColorStop(1, 'rgba(255, 248, 165, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(22 * s, -22 * s); ctx.lineTo(84 * s, -44 * s); ctx.lineTo(84 * s, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      this._drawSpr(ctx, 'submarine', 50 * s, 4 * s, false);
      ctx.restore();
    }

    // 4. ❄️ ICE: Gliding Starlight Sleigh!
    if (state.flags.sleighMode) {
      const slA = this.time * 0.62 - 0.8;
      const slR = R + 32 * s + Math.sin(this.time * 3.2) * 5 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(slA) * slR, cy + Math.sin(slA) * slR);
      ctx.rotate(slA + Math.PI * 0.5);
      this._drawVfx(ctx, 'flare', 0, -24 * s, 82 * s, '#ffe888', 0.6, 0, true);
      this._drawSpr(ctx, 'ice_sleigh', 52 * s, 4 * s, false);
      ctx.restore();
    }

    // 5. 🤖 CYBER: High-Speed Orbiting Retro-Futuristic Starship Cruiser!
    if (state.flags.starshipMode) {
      const stA = this.time * 0.88 - 1.2;
      const stR = R + 36 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(stA) * stR, cy + Math.sin(stA) * stR);
      ctx.rotate(stA + Math.PI * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tg = ctx.createLinearGradient(-16 * s, -22 * s, -82 * s, -22 * s);
      tg.addColorStop(0, 'rgba(72, 246, 255, 0.92)'); tg.addColorStop(1, 'rgba(72, 246, 255, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(-14 * s, -30 * s); ctx.lineTo(-82 * s, -22 * s); ctx.lineTo(-14 * s, -14 * s); ctx.closePath(); ctx.fill();
      ctx.restore();
      this._drawVfx(ctx, 'flare', -24 * s, -22 * s, 64 * s, '#52f6ff', 0.78, 0, true);
      this._drawSpr(ctx, 'starship', 54 * s, 4 * s, false);
      ctx.restore();
    }
  }

  _drawFxOverlay(ctx, s) {
    const { cx, cy, R } = this.getPlanetGeom();

    // 1. Expanding HDR Shockwave Rings!
    for (const sw of this.shockwaves) {
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      const rad = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - prog, 2));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = (10 * (1 - prog) + 2) * s;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 2. Flying Panel Drop-In Parabolic Arc with Kenney Stardust!
    for (const fl of this.flyingIcons) {
      const p = Math.min(1, fl.t / fl.dur);
      const e = 1 - Math.pow(1 - p, 2);
      const dst = this.getAnchorPos(fl.panelId, 16 * s);
      const x = fl.sx + (dst.x - fl.sx) * e;
      const y = fl.sy + (dst.y - fl.sy) * e - Math.sin(p * Math.PI) * 95 * s;
      this._drawVfx(ctx, 'flare', x, y, 76 * s, '#ffe888', 0.85 * (1 - p * 0.4), 0, true);
      const im = this.panelIcons[fl.panelId];
      if (im && im.complete && im.naturalWidth > 0) {
        const sz = (52 - p * 12) * s;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((1 - p) * 0.45);
        ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
    }

    // 3. Ballistic Comet Launch Arc with Blazing Fireball VFX!
    for (const bl of this.ballistics) {
      const p = Math.min(1, bl.t / bl.dur);
      const st = this.getAnchorPos(bl.fromId, 24 * s);
      const ang = -Math.PI * 0.725;
      const ex = cx + Math.cos(ang) * (R * 1.96);
      const ey = cy + Math.sin(ang) * (R * 1.96);
      const bx = st.x + (ex - st.x) * p;
      const by = st.y + (ey - st.y) * p - Math.sin(p * Math.PI) * 145 * s;
      this._drawVfx(ctx, 'fire', bx, by, (64 + p * 32) * s, '#ff8828', 0.95, this.time * 8, true);
      this._drawVfx(ctx, 'flare', bx, by, 120 * s, '#fff4a0', 0.95, 0, true);
    }

    // 4. Blazing Multi-Layer Fusion Beams with Endpoint Flares!
    for (const b of this.beams) {
      const p1 = this.getAnchorPos(b.fromId, 38 * s);
      const p2 = this.getAnchorPos(b.toId, 34 * s);
      const ratio = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ratio;
      ctx.lineCap = 'round';
      ctx.strokeStyle = b.color;
      ctx.lineWidth = (22 * ratio + 5) * s;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (8 * ratio + 2) * s;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.restore();
      this._drawVfx(ctx, 'flare', p2.x, p2.y, 140 * s * ratio, b.color, ratio, 0, true);
      this._drawVfx(ctx, 'light', p2.x, p2.y, 120 * s * (1.2 - ratio * 0.4), '#ffffff', ratio * 0.85, this.time * 4, true);
    }

    // 5. Chain-Reaction Energy Arcs
    for (const a of this.arcs) {
      const p1 = this.getAnchorPos(a.fromId, 28 * s);
      const p2 = this.getAnchorPos(a.toId, 28 * s);
      const ratio = Math.max(0, a.life / a.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ratio;
      ctx.strokeStyle = a.color;
      ctx.lineWidth = (5 * ratio + 1.8) * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(cx, cy, p2.x, p2.y); ctx.stroke();
      ctx.restore();
    }

    // 6. All Kenney CC0 Particle Pack Sprites (Additive Bloom & Volumetric Smoke!)
    for (const pt of this.particles) {
      const r = Math.max(0, pt.life / pt.maxLife);
      this._drawVfx(ctx, pt.vfx, pt.x, pt.y, pt.size * (0.45 + r * 0.55), pt.color, pt.alpha * r, pt.rot, pt.additive);
    }

    // 6B. Dramatic Planet-Slice Laser Fissure Cut!
    if (this.sliceCutTimer > 0) {
      const sr = this.sliceCutTimer / 0.85;
      this._drawVfx(ctx, 'beamline', cx, cy, R * 3.1, '#ff9838', sr * 0.95, 0.78, true);
      this._drawVfx(ctx, 'slash2', cx, cy, R * 2.5, '#fff4a0', sr, 0.78, true);
    }

    // 6C. TRUE 9-Frame Animated CC0 Cartoon Explosions!
    const expImg = this._img(this.vfx, 'expStrip');
    if (expImg) {
      for (const ex of this.explosions) {
        const idx = Math.min(8, Math.floor((ex.t / ex.dur) * 9));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, (1 - ex.t / ex.dur) * 1.8);
        ctx.translate(ex.x, ex.y);
        ctx.rotate(ex.rot);
        ctx.drawImage(expImg, idx * 192, 0, 192, 192, -ex.size * 0.5, -ex.size * 0.5, ex.size, ex.size);
        ctx.restore();
      }
    }

    // 6D. Crisp CC0 Kenney Vector Comic Emote Speech Bubbles!
    for (const em of this.emoteBubbles) {
      const im = this._img(this.emotes, em.key);
      if (!im) continue;
      const ep = em.t / em.dur;
      const pop = ep < 0.18 ? (0.4 + (ep / 0.18) * 0.75) : (ep < 0.3 ? (1.15 - ((ep - 0.18) / 0.12) * 0.15) : 1.0);
      const alpha = Math.min(1, ep * 6) * Math.min(1, (1 - ep) * 4.5);
      const sz = 40 * s * pop;
      const lift = ep * 24 * s;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(im, em.x - sz * 0.5, em.y - lift - sz * 0.5, sz, sz);
      ctx.restore();
    }

    // 7. Zero-Overlap Radially Anchored Popups with Automatic Anti-Collision Stagger
    ctx.font = `900 ${Math.round(15 * s)}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4 * s;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20, 18, 28, 0.92)';
    const minPopupY = this.banner ? this.H * 0.215 : 36 * s;
    const placedPopups = [];
    for (const pop of this.popups) {
      const pos = this.getAnchorPos(pop.panelId, (42 + pop.rise) * s);
      const px = Math.max(76 * s, Math.min(this.W - 76 * s, pos.x));
      let py = Math.max(minPopupY, Math.min(this.H - 72 * s, pos.y));
      for (let tries = 0; tries < 4; tries++) {
        const hit = placedPopups.some((o) => Math.abs(px - o.x) < 96 * s && Math.abs(py - o.y) < 22 * s);
        if (!hit) break;
        py = py + 23 * s <= this.H - 72 * s ? py + 23 * s : py - 23 * s;
      }
      placedPopups.push({ x: px, y: py });
      ctx.globalAlpha = Math.min(1, pop.life / Math.min(0.45, pop.maxLife));
      ctx.strokeText(pop.text, px, py);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
    }
    ctx.globalAlpha = 1;
  }

  _drawCinemaOverlay(ctx, W, H, s) {
    // 1. Sleek Cinema Letterbox Bars gliding smoothly during dramatic cutscenes!
    if (this.letterbox > 0.02) {
      const barH = Math.round(H * 0.055 * this.letterbox);
      ctx.fillStyle = `rgba(10, 14, 24, ${(0.72 * this.letterbox).toFixed(2)})`;
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
    }

    // 2. Sweeping Milestone Cutscene Title Banner across the Upper Sky!
    if (this.banner) {
      const b = this.banner;
      const prog = 1 - Math.max(0, b.life / b.maxLife);
      const fadeIn = Math.min(1, prog * 6);
      const fadeOut = Math.min(1, b.life * 2.5);
      const alpha = fadeIn * fadeOut;
      const slide = (1 - fadeIn) * 28 * s;
      const by = H * 0.105 + slide;
      const bw = Math.min(W * 0.72, 620 * s);
      const bh = 58 * s;

      ctx.save();
      ctx.globalAlpha = alpha;
      const bg = ctx.createLinearGradient(W * 0.5 - bw * 0.5, by, W * 0.5 + bw * 0.5, by);
      bg.addColorStop(0, 'rgba(14, 20, 38, 0)');
      bg.addColorStop(0.16, 'rgba(14, 20, 38, 0.82)');
      bg.addColorStop(0.84, 'rgba(14, 20, 38, 0.82)');
      bg.addColorStop(1, 'rgba(14, 20, 38, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(W * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh);

      // Luminous top & bottom gold/theme hairline borders
      const lineG = ctx.createLinearGradient(W * 0.5 - bw * 0.45, by, W * 0.5 + bw * 0.45, by);
      lineG.addColorStop(0, 'rgba(255,255,255,0)');
      lineG.addColorStop(0.5, b.color);
      lineG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lineG;
      ctx.fillRect(W * 0.5 - bw * 0.45, by - bh * 0.5, bw * 0.9, 2.2 * s);
      ctx.fillRect(W * 0.5 - bw * 0.45, by + bh * 0.5 - 2.2 * s, bw * 0.9, 2.2 * s);

      ctx.textAlign = 'center';
      ctx.font = `900 ${Math.round(21 * s)}px "Noto Sans TC", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14 * s;
      ctx.fillText(b.title, W * 0.5, by + 3 * s);
      if (b.sub) {
        ctx.shadowBlur = 0;
        ctx.font = `700 ${Math.round(10.5 * s)}px "Fredoka", sans-serif`;
        ctx.fillStyle = b.color;
        ctx.fillText(b.sub, W * 0.5, by + 20 * s);
      }
      ctx.restore();
    }

    // 3. Soft Additive Transformation Screen Flash
    if (this.screenFlash.alpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = this.screenFlash.alpha;
      ctx.fillStyle = this.screenFlash.color;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }
}
