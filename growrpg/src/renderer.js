// ============================================================================
// GROW RPG · 成長星球 RPG DX ULTRA — AAA Hand-Illustrated Canvas Renderer
// Features:
//  - 4 Cross-Fading Studio-Ghibli Painted HD Sky Backdrops (bg_*.jpg)
//  - 10 Genuine CC0 Kenney Particle Pack HDR Additive VFX (vfx_*.png)
//  - 12 Hand-Illustrated Transparent RPG Globes & Structures (spr_*.png)
//  - Live Articulated EYEZMAZE RPG Puppets: Evolving Hero, Wizard, Fairy,
//    Bouncy Slime, Flapping Red/Golden Dragon & Horned Demon King Boss!
//  - Cinematic JRPG Camera Zoom, Letterbox Bars, Sweeping Cutscene Banners,
//    Sword Slash Arcs, Floating Critical Damage Numbers & Aerial Fireworks!
// ============================================================================

import { PANELS, PANEL_MAP } from './data.js?v=rpg3';
import { RpgSkitDirector } from './skits.js?v=rpg3';

const ASSET_VER = '?v=rpg3';

const BG_FILES = {
  meadow: 'assets/bg/bg_meadow.jpg',
  dragon: 'assets/bg/bg_dragon.jpg',
  arcane: 'assets/bg/bg_arcane.jpg',
  demon:  'assets/bg/bg_demon.jpg',
};

const VFX_FILES = {
  fire:      'assets/vfx/vfx_fire.png',
  flare:     'assets/vfx/vfx_flare.png',
  light:     'assets/vfx/vfx_light.png',
  magic:     'assets/vfx/vfx_magic.png',
  ring:      'assets/vfx/vfx_ring.png',
  smoke:     'assets/vfx/vfx_smoke.png',
  spark:     'assets/vfx/vfx_spark.png',
  star:      'assets/vfx/vfx_star.png',
  star4:     'assets/vfx/vfx_star4.png',
  twirl:     'assets/vfx/vfx_twirl.png',
  slash:     'assets/vfx/vfx_slash.png',
  slash2:    'assets/vfx/vfx_slash2.png',
  rune1:     'assets/vfx/vfx_rune1.png',
  rune2:     'assets/vfx/vfx_rune2.png',
  rune3:     'assets/vfx/vfx_rune3.png',
  muzzle:    'assets/vfx/vfx_muzzle.png',
  jet:       'assets/vfx/vfx_jet.png',
  streak:    'assets/vfx/vfx_streak.png',
  beamline:  'assets/vfx/vfx_beamline.png',
  scorch:    'assets/vfx/vfx_scorch.png',
  flame:     'assets/vfx/vfx_flame.png',
  shockring: 'assets/vfx/vfx_shockring.png',
  cloud1:    'assets/vfx/vfx_cloud1.png',
  cloud2:    'assets/vfx/vfx_cloud2.png',
  cloud3:    'assets/vfx/vfx_cloud3.png',
  expStrip:  'assets/vfx/vfx_explosion_strip.png',
};

const EMOTE_FILES = {
  heart:    'assets/emotes/emote_heart.png',
  idea:     'assets/emotes/emote_idea.png',
  star:     'assets/emotes/emote_star.png',
  stars:    'assets/emotes/emote_stars.png',
  music:    'assets/emotes/emote_music.png',
  alert:    'assets/emotes/emote_alert.png',
  drop:     'assets/emotes/emote_drop.png',
  anger:    'assets/emotes/emote_anger.png',
  swirl:    'assets/emotes/emote_swirl.png',
  happy:    'assets/emotes/emote_happy.png',
  laugh:    'assets/emotes/emote_laugh.png',
  question: 'assets/emotes/emote_question.png',
};

const SPRITE_FILES = {
  planet_meadow: 'assets/sprites/spr_planet_meadow.png',
  planet_dragon: 'assets/sprites/spr_planet_dragon.png',
  planet_arcane: 'assets/sprites/spr_planet_arcane.png',
  planet_demon:  'assets/sprites/spr_planet_demon.png',
  house_max:     'assets/sprites/spr_house_max.png',
  tree_max:      'assets/sprites/spr_tree_max.png',
  castle_max:    'assets/sprites/spr_castle_max.png',
  tower_max:     'assets/sprites/spr_tower_max.png',
  rock_max:      'assets/sprites/spr_rock_max.png',
  chest_max:     'assets/sprites/spr_chest_max.png',
  demon_citadel: 'assets/sprites/spr_demon_citadel.png',
  galleon:       'assets/sprites/spr_galleon.png',
};

export class GrowRpgRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = canvas.width || 1200;
    this.H = canvas.height || 900;
    this.time = 0;

    this.bgs = {};
    this.vfx = {};
    this.emotes = {};
    this.sprites = {};
    this.panelIcons = {};
    this.tintCache = new Map();

    // Load all images
    for (const [k, url] of Object.entries(BG_FILES)) this._load(this.bgs, k, url);
    for (const [k, url] of Object.entries(VFX_FILES)) this._load(this.vfx, k, url);
    for (const [k, url] of Object.entries(EMOTE_FILES)) this._load(this.emotes, k, url);
    for (const [k, url] of Object.entries(SPRITE_FILES)) this._load(this.sprites, k, url);
    for (const p of PANELS) this._load(this.panelIcons, p.id, `assets/icons/icon_${p.id}.png`);

    this.explosions = [];
    this.emoteBubbles = [];
    this.meteors = [];
    this.meteorTimer = 1.8;
    this.orbitClouds = Array.from({ length: 5 }, (_, i) => ({
      angle: i * 1.26,
      dist: 1.24 + (i % 3) * 0.14,
      speed: (i % 2 === 0 ? 1 : -1) * (0.042 + i * 0.008),
      scale: 0.72 + (i % 3) * 0.24,
      key: `cloud${(i % 3) + 1}`,
    }));

    // Ambient floating weather motes
    this.ambientDrops = Array.from({ length: 34 }, () => ({
      x: Math.random(), y: Math.random(),
      size: 0.4 + Math.random() * 0.9,
      speed: 0.04 + Math.random() * 0.09,
      phase: Math.random() * Math.PI * 2,
    }));

    // Hero live orbital patrol state
    this.heroAngle = -0.42;
    this.heroTargetAngle = null;
    this.heroAttackTimer = 0;
    this.heroBounceOff = 0;

    this.emitAccum = 0;
    this.skitDirector = new RpgSkitDirector(this);
    this.resetFx();
  }

  _load(store, key, url) {
    const im = new Image();
    im.decoding = 'async';
    im.src = url + ASSET_VER;
    store[key] = im;
  }

  _img(store, key) {
    const im = store[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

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

  _drawSpr(ctx, store, key, h, yOff = 0, centered = false) {
    const im = this._img(store, key);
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
    this.themeBlend = { dragon: 0, arcane: 0, demon: 0 };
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
    this.damageNums = [];
    this.slashes = [];
    this.arcs = [];
    this.beams = [];
    this.shockwaves = [];
    this.flyingIcons = [];
    this.particles = [];
    this.heroAngle = -0.42;
    this.heroTargetAngle = null;
    this.heroAttackTimer = 0;
    this.heroBounceOff = 0;
    this.explosions = [];
    this.emoteBubbles = [];
    if (this.skitDirector) this.skitDirector.reset();
  }

  _spawnExplosion(x, y, size = 145, dur = 0.56) {
    if (this.explosions.length > 14) this.explosions.shift();
    this.explosions.push({ x, y, size, t: 0, dur, rot: Math.random() * Math.PI * 2 });
  }

  spawnEmote(key, x, y, dur = 1.25) {
    if (!this.emotes[key]) return;
    if (this.emoteBubbles.length > 16) this.emoteBubbles.shift();
    this.emoteBubbles.push({ key, x, y, t: 0, dur });
  }

  // Interactive Click-to-Poke RPG Diorama Easter Egg!
  pokeAt(normX, normY, state) {
    const px = normX * this.W;
    const py = normY * this.H;
    const { cx, cy, R, s } = this.getPlanetGeom();

    let hitId = null;
    let bestDist = 58 * s;
    for (const p of PANELS) {
      if ((state.levels[p.id] || 0) <= 0) continue;
      const pos = this.getAnchorPos(p.id, 34 * s);
      const d = Math.hypot(px - pos.x, py - pos.y);
      if (d < bestDist) { bestDist = d; hitId = p.id; }
    }

    if (hitId) {
      this.popAnim[hitId] = { t: 0, dur: 0.55 };
      const pos = this.getAnchorPos(hitId, 48 * s);
      const emoteMap = {
        house: 'happy', tree: 'music', castle: 'star', water: 'music',
        tower: 'idea', rock: state.rpg.dragonState === 'tamed' ? 'heart' : 'anger',
        chest: 'stars', stairs: state.rpg.demonState === 'befriended' ? 'heart' : 'alert',
      };
      this.spawnEmote(emoteMap[hitId] || 'happy', pos.x, pos.y - 12 * s, 1.35);
      this.heroTargetAngle = PANEL_MAP[hitId].angle - 0.16;
      this.heroAttackTimer = 0.75;
      if (hitId === 'stairs' && state.rpg.demonState !== 'befriended') {
        this.slashes.push({ x: pos.x, y: pos.y, rot: -0.6, life: 0.5, maxLife: 0.5, color: '#ffe868' });
        this._spawnExplosion(pos.x, pos.y, 130 * s, 0.52);
        this.shake = 8 * s;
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
      return { hit: hitId, sfx: hitId === 'stairs' && state.rpg.demonState !== 'befriended' ? 'boss_clash' : 'combo' };
    }

    if (Math.hypot(px - cx, py - cy) < R * 1.05) {
      this.shockwaves.push({ x: px, y: py, r: 8 * s, maxR: 78 * s, color: '#fff296', life: 0.45, maxLife: 0.45 });
      this._spawnBurst(px, py, '#ffe878', 10, s, 'star4');
      this.spawnEmote(Math.random() < 0.5 ? 'heart' : 'laugh', px, py - 24 * s, 1.25);
      return { hit: 'planet', sfx: 'hero_action' };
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
    const R = Math.round(minDim * 0.228);
    const cx = this.W * 0.5;
    const cy = this.H * 0.485 + Math.sin(this.time * 1.55) * (minDim * 0.005);
    return { cx, cy, R, s: R / 155 };
  }

  getAnchorPos(id, extraR = 0) {
    const { cx, cy, R } = this.getPlanetGeom();
    const ang = PANEL_MAP[id]?.angle ?? -Math.PI * 0.5;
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
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 16 * s,
        size: (16 + Math.random() * 24) * s,
        vfx: i % 3 === 0 ? 'star4' : vfxKey,
        color,
        life: 0.55 + Math.random() * 0.45,
        additive: true,
      });
    }
    this._spawnVfxParticle({
      x, y, size: 78 * s, grow: 52 * s, vfx: 'flare', color, alpha: 0.88, rot: 0, vrot: 0, life: 0.34, additive: true,
    });
  }

  _spawnFirework() {
    const { cx, cy, R, s } = this.getPlanetGeom();
    const ang = Math.random() * Math.PI * 2;
    const dist = R * (1.55 + Math.random() * 0.65);
    const fx = cx + Math.cos(ang) * dist;
    const fy = cy + Math.sin(ang) * dist * 0.80;
    const palette = ['#ffe858', '#ff6496', '#58f2ff', '#78ff98', '#ffa238', '#d488ff'];
    const col = palette[Math.floor(Math.random() * palette.length)];

    this._spawnVfxParticle({ x: fx, y: fy, size: 95 * s, grow: 40 * s, vfx: 'flare', color: '#ffffff', alpha: 0.92, rot: 0, vrot: 0, life: 0.32 });
    this._spawnVfxParticle({ x: fx, y: fy, size: 42 * s, grow: 132 * s, vfx: 'light', color: col, alpha: 0.78, life: 0.60 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.12;
      const sp = (56 + Math.random() * 90) * s;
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
    const startX = p.side === 'left' ? 32 : this.W - 32;
    const startY = this.H * (0.18 + idx * 0.21);
    this.flyingIcons.push({ panelId, sx: startX, sy: startY, t: 0, dur: 0.36 });
  }

  triggerEventFx(evt, state = null) {
    const { cx, cy, R, s } = this.getPlanetGeom();
    if (this.skitDirector && state) this.skitDirector.onEvent(evt, state);
    if (evt.target && PANEL_MAP[evt.target] && (evt.type === 'place' || evt.type === 'combo' || evt.type === 'hero_action')) {
      this.heroTargetAngle = PANEL_MAP[evt.target].angle - 0.16;
      this.heroAttackTimer = Math.max(this.heroAttackTimer, 0.72);
    }
    if (evt.target && PANEL_MAP[evt.target]) {
      this.popAnim[evt.target] = { t: 0, dur: 0.62 };
      const pos = this.getAnchorPos(evt.target, 38 * s);
      const col = evt.type === 'max' ? '#ffe048'
        : (evt.type === 'mishap' ? '#ff6454'
          : (evt.type === 'boss_clash' ? '#ff9640'
            : (evt.type === 'beam' ? '#fff078'
              : (evt.type === 'combo' || evt.type === 'transform' ? '#68f2ff' : '#ffffff'))));
      const tag = evt.type === 'max' ? '★ Lv.MAX! ★'
        : (evt.type === 'levelup' ? 'Lv.UP!'
          : (evt.type === 'mishap' ? '× 哎呀!'
            : (evt.type === 'boss_clash' ? '⚔️ 必殺斬擊!'
              : (evt.type === 'beam' ? '✨ 聖光共鳴!'
                : (evt.type === 'transform' ? '★ 世界劇變! ★'
                  : (evt.type === 'combo' ? '✦ 連鎖進化!' : `＋${PANEL_MAP[evt.target].zh}`))))));
      const priority = evt.type === 'max' || evt.type === 'transform' || evt.type === 'boss_clash' || evt.type === 'beam'
        ? 4 : (evt.type === 'mishap' ? 3 : (evt.type === 'combo' ? 2 : 1));
      const prev = this.popups.find((p) => p.panelId === evt.target);
      if (!prev || priority >= prev.priority) {
        this.popups = this.popups.filter((p) => p.panelId !== evt.target);
        this.popups.push({ panelId: evt.target, rise: 0, text: tag, color: col, life: 1.05, maxLife: 1.05, priority });
      }

      this._spawnBurst(pos.x, pos.y, col, evt.type === 'max' ? 14 : 7, s, evt.type === 'max' ? 'star' : 'magic');

      if (evt.type === 'place') {
        this.shockwaves.push({ x: pos.x, y: pos.y, r: 10 * s, maxR: 62 * s, color: '#ffffff', life: 0.42, maxLife: 0.42 });
        this.spawnEmote('idea', pos.x, pos.y - 26 * s, 1.15);
        for (let i = 0; i < 4; i++) {
          this._spawnVfxParticle({
            x: pos.x + (Math.random() - 0.5) * 16 * s, y: pos.y + (Math.random() - 0.5) * 16 * s,
            vx: (Math.random() - 0.5) * 44 * s, vy: (Math.random() - 0.5) * 44 * s,
            size: 28 * s, grow: 28 * s, vfx: 'cloud1', color: '#ffffff', alpha: 0.56, life: 0.5, additive: false,
          });
        }
      } else if (evt.type === 'max') {
        this.spawnEmote('stars', pos.x, pos.y - 28 * s, 1.35);
        this._spawnVfxParticle({ x: pos.x, y: pos.y, size: 112 * s, grow: 48 * s, vfx: 'rune1', color: '#ffe458', alpha: 0.85, vrot: 2.2, life: 0.65 });
      } else if (evt.type === 'mishap') {
        this.spawnEmote(evt.target === 'stairs' ? 'alert' : 'drop', pos.x, pos.y - 28 * s, 1.4);
      } else if (evt.type === 'combo') {
        this.spawnEmote(evt.target === 'stairs' && state?.rpg?.demonState === 'befriended' ? 'heart' : 'music', pos.x, pos.y - 26 * s, 1.2);
      }

      if (evt.type === 'mishap' && evt.target === 'stairs') {
        this.heroBounceOff = 1.6;
        this.shake = 12 * s;
      }

      if (evt.type === 'boss_clash') {
        // Hero lunges right to the monster/boss and unleashes a blazing CC0 HD Slash + 9-Frame Explosion!
        this.heroTargetAngle = (PANEL_MAP[evt.target].angle) - 0.28;
        this.heroAttackTimer = 1.2;
        this.shake = 18 * s;
        this.screenFlash = { alpha: 0.42, color: '#fff4c4' };
        this.slashes.push({ x: pos.x, y: pos.y, rot: -0.65, life: 0.62, maxLife: 0.62, color: '#ffe868' });
        this.slashes.push({ x: pos.x, y: pos.y, rot: 0.72, life: 0.62, maxLife: 0.62, color: '#68f2ff' });
        this._spawnExplosion(pos.x, pos.y, 175 * s, 0.62);
        this._spawnVfxParticle({ x: pos.x, y: pos.y, size: 145 * s, grow: 65 * s, vfx: 'scorch', color: '#ff9638', alpha: 0.85, life: 0.58 });
        this.spawnEmote('alert', pos.x, pos.y - 36 * s, 1.25);
        this.shockwaves.push({ x: pos.x, y: pos.y, r: 14 * s, maxR: 165 * s, color: '#ffe058', life: 0.68, maxLife: 0.68 });
        this._spawnBurst(pos.x, pos.y, '#ffe458', 22, s * 1.2, 'spark');
        this.damageNums.push({
          x: pos.x, y: pos.y - 24 * s,
          text: `${evt.damage || 9999}!! CRITICAL!`,
          color: '#ffe848', life: 1.45, maxLife: 1.45,
        });
        this._triggerCinematicFocus(
          1.14, (pos.x - cx) * 0.24, (pos.y - cy) * 0.24, 1.35,
          evt.target === 'rock' ? '🐉 巨龍決戰 · 秘銀火山討伐！' : '⚔️ 最終奧義 · 王者聖劍斬 9999！',
          evt.target === 'rock' ? 'DRAGON SLAYER CLASH' : 'DEMON KING DEFEATED',
          '#ffe058'
        );
      }

      if (evt.from && PANEL_MAP[evt.from]) {
        if (evt.type === 'beam') {
          this.beams.push({ fromId: evt.from, toId: evt.target, color: '#ffe868', life: 1.2, maxLife: 1.2 });
          this.screenFlash = { alpha: 0.28, color: '#fff8c8' };
          this.shake = 10 * s;
          this._triggerCinematicFocus(
            1.11, (pos.x - cx) * 0.22, (pos.y - cy) * 0.22, 1.25,
            evt.from === 'chest' ? '⚔️ 王者聖劍覺醒 · 黃金神鎧降臨！'
              : (evt.from === 'tower' ? '⚡ 星界審判砲 · 魔導全開轟擊！' : '🌿 黃金世界樹 · 生命聖光祝福！'),
            'LEGENDARY RESONANCE', '#ffe878'
          );
        } else if (evt.type === 'combo') {
          this.arcs.push({ fromId: evt.from, toId: evt.target, color: col, life: 0.85, maxLife: 0.85 });
        }
      }
    }

    if (evt.type === 'transform') {
      this.shake = 18 * s;
      const cfgMap = {
        meadow: { col: '#ff52a8', vfx: 'spark', title: '😈 最終決戰 · 黑曜魔王城降臨！', sub: 'DEMON KING AWAKENS' },
        dragon: { col: '#ff9628', vfx: 'fire',  title: '🐉 龍魂契約 · 黃金蒼穹飛龍王國！', sub: 'DRAGON KNIGHT REALM' },
        arcane: { col: '#9e70ff', vfx: 'star',  title: '🔮 魔導昇華 · 星界大賢者帝國！', sub: 'ASTRAL ARCHMAGE EMPIRE' },
        demon:  { col: '#ff64b4', vfx: 'magic', title: '🏮 奇蹟和解 · 月夜星光慶典王國！', sub: 'MOONLIT FESTIVAL PACT' },
      };
      const cfg = cfgMap[evt.theme] || cfgMap.meadow;
      this.screenFlash = { alpha: 0.48, color: cfg.col };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.25, maxR: R * 2.75, color: cfg.col, life: 0.90, maxLife: 0.90 });
      this._spawnBurst(cx, cy, cfg.col, 24, s * 1.25, cfg.vfx);
      this._spawnVfxParticle({ x: cx, y: cy, size: R * 2.2, grow: R * 1.3, vfx: 'light', color: cfg.col, alpha: 0.82, life: 0.7 });
      this._triggerCinematicFocus(1.13, 0, 0, 1.4, cfg.title, cfg.sub, cfg.col);
    }

    if (evt.type === 'ending') {
      const victory = evt.ending !== 'hero_defeat';
      this.shake = (victory ? 10 : 14) * s;
      this.screenFlash = { alpha: victory ? 0.36 : 0.32, color: victory ? '#fffce0' : '#ff6868' };
      this.shockwaves.push({ x: cx, y: cy, r: R * 0.45, maxR: R * 2.8, color: victory ? '#ffe458' : '#ff5858', life: 1.0, maxLife: 1.0 });
      if (victory) {
        this._triggerCinematicFocus(1.06, 0, 0, 1.75, '★ VICTORY · ALL Lv.MAX 勇者傳說誕生！ ★', 'GROW RPG DX', '#ffe878');
        for (let i = 0; i < 8; i++) this._spawnFirework();
      } else {
        this._triggerCinematicFocus(1.05, 0, 0, 1.4, '💥 勇者暫時撤退… 再練功挑戰魔王！', 'TRY ANOTHER ORDER', '#ff7878');
      }
    }
  }

  _emitLiveAmbientVfx(dt, state) {
    this.emitAccum += dt;
    if (this.emitAccum < 0.085) return;
    this.emitAccum = 0;

    const { cx, cy, R, s } = this.getPlanetGeom();

    // 1. World Tree falling golden fairy leaves
    if (state.levels.tree >= 4) {
      const p = this.getAnchorPos('tree', 48 * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 34 * s, y: p.y + (Math.random() - 0.5) * 28 * s,
        vx: (Math.random() - 0.5) * 18 * s, vy: -22 * s,
        size: 18 * s, vfx: 'magic', color: '#a8ff88', alpha: 0.78, life: 0.75,
      });
    }

    // 2. Wizard Arcane Tower pulsing cyan mana sparks
    if (state.levels.tower >= 3) {
      const p = this.getAnchorPos('tower', 64 * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 16 * s, y: p.y + (Math.random() - 0.5) * 16 * s,
        vx: (Math.random() - 0.5) * 20 * s, vy: -28 * s,
        size: 20 * s, vfx: 'star4', color: '#68f2ff', alpha: 0.85, life: 0.6,
      });
    }

    // 3. Red / Golden Dragon ember feathers
    if (state.rpg.dragonState === 'awake' || state.rpg.dragonState === 'tamed') {
      const dAng = state.rpg.dragonState === 'tamed' ? (this.time * 0.55 - 0.9) : (PANEL_MAP.rock.angle);
      const dR = R + (state.rpg.dragonState === 'tamed' ? 62 : 74) * s;
      this._spawnVfxParticle({
        x: cx + Math.cos(dAng) * dR + (Math.random() - 0.5) * 20 * s,
        y: cy + Math.sin(dAng) * dR + (Math.random() - 0.5) * 20 * s,
        vx: (Math.random() - 0.5) * 26 * s, vy: -20 * s,
        size: 22 * s, vfx: 'fire', color: state.rpg.dragonState === 'tamed' ? '#ffd048' : '#ff6820',
        alpha: 0.82, life: 0.55,
      });
    }

    // 4. Demon Citadel dark sparks or warm festival lanterns
    if (state.flags.demonCitadelRisen) {
      const p = this.getAnchorPos('stairs', 52 * s);
      const friendly = state.rpg.demonState === 'befriended';
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 32 * s, y: p.y + (Math.random() - 0.5) * 26 * s,
        vx: (Math.random() - 0.5) * 22 * s, vy: -26 * s,
        size: 20 * s, vfx: friendly ? 'star' : 'spark',
        color: friendly ? '#ffe070' : '#d848ff', alpha: 0.78, life: 0.62,
      });
    }

    // 5. Twinkling Diamond Glints on Lv.MAX Structures
    const maxed = PANELS.filter((p) => (state.levels[p.id] || 0) >= p.maxLv);
    if (maxed.length > 0 && Math.random() < 0.48) {
      const pick = maxed[Math.floor(Math.random() * maxed.length)];
      const p = this.getAnchorPos(pick.id, (32 + Math.random() * 24) * s);
      this._spawnVfxParticle({
        x: p.x + (Math.random() - 0.5) * 24 * s, y: p.y + (Math.random() - 0.5) * 24 * s,
        size: 22 * s, vfx: 'star', color: '#fff4a8', alpha: 0.9, vrot: 2.2, life: 0.52,
      });
    }
  }

  update(dt, state, rawDt = dt) {
    const vfxDt = Math.max(dt, Math.min(0.12, rawDt));
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - vfxDt * 28);
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - vfxDt * 1.45);
    if (this.heroAttackTimer > 0) this.heroAttackTimer = Math.max(0, this.heroAttackTimer - vfxDt);
    if (this.heroBounceOff > 0) this.heroBounceOff = Math.max(0, this.heroBounceOff - vfxDt);

    // Smooth camera director
    if (this.camHoldTimer > 0) {
      this.camHoldTimer -= vfxDt;
      if (this.camHoldTimer <= 0) {
        this.camTargetZoom = 1.0; this.camTargetX = 0; this.camTargetY = 0; this.letterboxTarget = 0;
      }
    }
    const camEase = Math.min(1, vfxDt * 5.2);
    this.camZoom += (this.camTargetZoom - this.camZoom) * camEase;
    this.camFocusX += (this.camTargetX - this.camFocusX) * camEase;
    this.camFocusY += (this.camTargetY - this.camFocusY) * camEase;
    this.letterbox += (this.letterboxTarget - this.letterbox) * Math.min(1, vfxDt * 6.5);

    if (this.banner) {
      this.banner.life -= vfxDt;
      if (this.banner.life <= 0) this.banner = null;
    }

    // Smooth cross-fade across 4 RPG world themes
    const th = state.flags.theme;
    for (const k of ['dragon', 'arcane', 'demon']) {
      const target = th === k ? 1 : 0;
      this.themeBlend[k] += (target - this.themeBlend[k]) * Math.min(1, vfxDt * 2.8);
    }

    // Hero live circular world patrol (or lunge toward Boss!)
    if (this.heroAttackTimer > 0 && this.heroTargetAngle !== null) {
      const diff = Math.atan2(Math.sin(this.heroTargetAngle - this.heroAngle), Math.cos(this.heroTargetAngle - this.heroAngle));
      this.heroAngle += diff * Math.min(1, vfxDt * 9);
    } else if (state.placed.length > 0 && state.flags.ending !== 'hero_defeat') {
      this.heroTargetAngle = null;
      this.heroAngle += dt * 0.42;
    }

    for (const id of Object.keys(this.popAnim)) {
      this.popAnim[id].t += vfxDt;
      if (this.popAnim[id].t >= this.popAnim[id].dur) delete this.popAnim[id];
    }

    for (const p of this.popups) { p.life -= vfxDt; p.rise += vfxDt * 24; }
    this.popups = this.popups.filter((p) => p.life > 0);

    for (const d of this.damageNums) { d.life -= vfxDt; d.y -= vfxDt * 34; }
    this.damageNums = this.damageNums.filter((d) => d.life > 0);

    for (const sl of this.slashes) sl.life -= vfxDt;
    this.slashes = this.slashes.filter((sl) => sl.life > 0);

    for (const a of this.arcs) a.life -= vfxDt;
    this.arcs = this.arcs.filter((a) => a.life > 0);

    for (const b of this.beams) b.life -= vfxDt;
    this.beams = this.beams.filter((b) => b.life > 0);

    for (const sw of this.shockwaves) sw.life -= vfxDt;
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);

    for (const fl of this.flyingIcons) {
      fl.t += vfxDt;
      if (Math.random() < 0.72) {
        const p = Math.min(1, fl.t / fl.dur);
        const e = 1 - Math.pow(1 - p, 2);
        const dst = this.getAnchorPos(fl.panelId, 16);
        const x = fl.sx + (dst.x - fl.sx) * e;
        const y = fl.sy + (dst.y - fl.sy) * e - Math.sin(p * Math.PI) * 90;
        this._spawnVfxParticle({ x, y, size: 22, vfx: 'star4', color: '#ffe878', life: 0.34, alpha: 0.85 });
      }
    }
    this.flyingIcons = this.flyingIcons.filter((fl) => fl.t < fl.dur);

    for (const pt of this.particles) {
      pt.x += pt.vx * vfxDt;
      pt.y += pt.vy * vfxDt;
      pt.vx *= Math.pow(pt.drag, vfxDt * 60);
      pt.vy *= Math.pow(pt.drag, vfxDt * 60);
      pt.size += pt.grow * vfxDt;
      pt.rot += pt.vrot * vfxDt;
      pt.life -= vfxDt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    this._emitLiveAmbientVfx(dt, state);
    if (this.skitDirector) this.skitDirector.update(vfxDt, state);

    // 9-Frame Explosions, Vector Emotes, Orbiting Clouds & Shooting Stars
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
        vx: (250 + Math.random() * 190) * (Math.random() < 0.5 ? 1 : -1),
        vy: 115 + Math.random() * 85,
        t: 0, dur: 0.65 + Math.random() * 0.35,
      });
    }
    for (const m of this.meteors) { m.t += vfxDt; m.x += m.vx * vfxDt; m.y += m.vy * vfxDt; }
    this.meteors = this.meteors.filter((m) => m.t < m.dur);

    const end = state.flags.ending;
    if (end && end !== 'hero_defeat' && end !== 'hero_victory' && Math.random() < dt * 3.1) {
      this._spawnFirework();
    }
  }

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

    // 1. Cross-Fading Painted Storybook HD Sky Backdrop
    this._drawPaintedSky(ctx, W, H, cx, cy, R, s, state);

    // Dynamic Cinematic Camera Zoom + Focus Pan + Shake
    ctx.save();
    ctx.translate(W * 0.5 - this.camFocusX, H * 0.5 - this.camFocusY);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-W * 0.5, -H * 0.5);
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // 2. Back Orbital Ring, Arcane Runes & Rainbow Halo
    this._drawBackOrbit(ctx, cx, cy, R, s, state);

    // 3. Hand-Illustrated Fantasy RPG Planet Globe + Equatorial River
    this._drawPlanetSphere(ctx, cx, cy, R, s, state);

    // 4. All 8 Hand-Illustrated Progressive RPG Structures
    this._drawStructures(ctx, cx, cy, R, s, state);

    // 5. Live Articulated RPG Characters & EYEZMAZE Inter-Block Story Skits!
    this._drawRpgActors(ctx, cx, cy, R, s, state);
    if (this.skitDirector) this.skitDirector.render(ctx, s);

    // 6. HDR Kenney CC0 VFX, Slash Arcs, Beams, Critical Damage Numbers & Popups
    this._drawFxOverlay(ctx, s);

    ctx.restore();

    // 7. Screen-Space Cinema Framing (Letterbox Bars, Sweeping Cutscene Banner & Flash)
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
    const altTotal = Math.min(1, this.themeBlend.dragon + this.themeBlend.arcane + this.themeBlend.demon);
    const kenBurns = 1.045 + Math.sin(this.time * 0.24) * 0.014;

    ctx.fillStyle = '#182848';
    ctx.fillRect(0, 0, W, H);

    if (altTotal < 0.99) {
      this._drawBgCover(ctx, this._img(this.bgs, 'meadow'), W, H, 1 - altTotal, kenBurns);
      if (state.flags.ending === 'true_hero') {
        ctx.fillStyle = 'rgba(18, 36, 82, 0.22)';
        ctx.fillRect(0, 0, W, H);
      }
    }
    for (const k of ['dragon', 'arcane', 'demon']) {
      if (this.themeBlend[k] > 0.01) {
        this._drawBgCover(ctx, this._img(this.bgs, k), W, H, this.themeBlend[k], kenBurns);
      }
    }

    // Live Ambient Weather & Magic Dust
    for (const d of this.ambientDrops) {
      const ay = th === 'dragon' || th === 'demon'
        ? H - (((d.y + this.time * d.speed) % 1) * H)
        : ((d.y + this.time * d.speed * 0.65) % 1) * H;
      const ax = d.x * W + Math.sin(this.time * 1.6 + d.phase) * 18 * s;
      const col = th === 'dragon' ? '#ffb248'
        : (th === 'arcane' ? '#a288ff'
          : (th === 'demon' ? '#ffe078' : '#fffbe0'));
      this._drawVfx(ctx, th === 'arcane' ? 'star4' : 'magic', ax, ay, (10 + d.size * 10) * s, col, 0.58, this.time + d.phase, true);
    }

    // Deep-Space Shooting Star Meteors across the painted sky!
    for (const m of this.meteors) {
      const mp = m.t / m.dur;
      const ma = Math.sin(mp * Math.PI);
      const ang = Math.atan2(m.vy, m.vx) + Math.PI * 0.5;
      this._drawVfx(ctx, 'streak', m.x, m.y, 110 * s, '#fff4cc', 0.85 * ma, ang, true);
      this._drawVfx(ctx, 'star4', m.x, m.y, 28 * s, '#ffffff', 0.95 * ma, m.t * 8, true);
    }

    // Atmosphere halo behind the fantasy globe for razor-sharp foreground contrast
    const auraCol = th === 'dragon' ? '#ff9638'
      : (th === 'arcane' ? '#9270ff'
        : (th === 'demon' ? '#ff64b8' : '#fff6c8'));
    this._drawVfx(ctx, 'ring', cx, cy, R * 3.85, auraCol, th === 'meadow' ? 0.34 : 0.44, 0, true);
    if (state.flags.ending && state.flags.ending !== 'hero_defeat') {
      this._drawVfx(ctx, 'rune1', cx, cy, R * 3.45, auraCol, 0.28, this.time * 0.22, true);
    }
  }

  _drawBackOrbit(ctx, cx, cy, R, s, state) {
    const th = state.flags.theme;

    // Radiant Rainbow when Sacred River + World Tree blossom
    if (state.flags.riverFlowing && state.levels.tree >= 3 && th === 'meadow') {
      const rbColors = ['#ff5964', '#ff9f1c', '#ffe66d', '#4ce07a', '#3cc6f4', '#8e6cff'];
      ctx.save();
      ctx.globalAlpha = state.flags.ending === 'true_hero' ? 0.72 : 0.42;
      rbColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.4 * s;
        ctx.beginPath();
        ctx.arc(cx, cy + R * 0.08, R * 1.70 - i * 4.4 * s, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Rotating Golden Arcane Magic Circle behind planet in Arcane / Tower Lv.MAX mode!
    if (th === 'arcane' || state.levels.tower >= 5) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.25);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = th === 'arcane' ? 'rgba(130, 224, 255, 0.55)' : 'rgba(255, 232, 138, 0.42)';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.arc(0, 0, R * 1.56, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([12 * s, 8 * s]);
      ctx.beginPath(); ctx.arc(0, 0, R * 1.66, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      // Hexagram star
      for (let t = 0; t < 2; t++) {
        ctx.beginPath();
        for (let i = 0; i <= 3; i++) {
          const a = (i / 3) * Math.PI * 2 + t * Math.PI;
          const x = Math.cos(a) * R * 1.56, y = Math.sin(a) * R * 1.56;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawPlanetSphere(ctx, cx, cy, R, s, state) {
    ctx.save();
    ctx.translate(cx, cy);

    // Floating ground shadow
    ctx.fillStyle = 'rgba(10, 18, 36, 0.24)';
    ctx.beginPath(); ctx.ellipse(0, R * 1.15, R * 0.68, R * 0.11, 0, 0, Math.PI * 2); ctx.fill();

    const diam = R * 2.18;
    const meadowImg = this._img(this.sprites, 'planet_meadow');
    const altTotal = Math.min(1, this.themeBlend.dragon + this.themeBlend.arcane + this.themeBlend.demon);

    if (altTotal < 0.99 && meadowImg) {
      ctx.save();
      ctx.globalAlpha = 1 - altTotal;
      ctx.drawImage(meadowImg, -diam * 0.5, -diam * 0.5, diam, diam);
      ctx.restore();
    }

    const themeSprs = [
      ['dragon', 'planet_dragon'],
      ['arcane', 'planet_arcane'],
      ['demon',  'planet_demon'],
    ];
    for (const [k, sprKey] of themeSprs) {
      const a = this.themeBlend[k];
      const im = this._img(this.sprites, sprKey);
      if (a > 0.02 && im) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.drawImage(im, -diam * 0.5, -diam * 0.5, diam, diam);
        ctx.restore();
      }
    }

    // Sparkling Equatorial Sacred River Ring once Water is placed!
    if (state.flags.riverFlowing) {
      const rW = (7 + state.levels.water * 2.4) * s;
      ctx.save();
      ctx.strokeStyle = 'rgba(42, 182, 248, 0.85)';
      ctx.lineWidth = rW;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 250, 255, 0.86)';
      ctx.lineWidth = rW * 0.28;
      ctx.setLineDash([14 * s, 10 * s]);
      ctx.lineDashOffset = -this.time * 32 * s;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // HD Spherical Atmospheric Fresnel Rim-Light & Sunlit Specular Gloss!
    const th = state.flags.theme;
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R * 1.02, 0, Math.PI * 2); ctx.clip();
    const specG = ctx.createRadialGradient(-R * 0.40, -R * 0.42, R * 0.06, -R * 0.14, -R * 0.14, R * 1.15);
    specG.addColorStop(0, 'rgba(255, 255, 245, 0.26)');
    specG.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    specG.addColorStop(0.82, 'rgba(10, 22, 48, 0.08)');
    specG.addColorStop(1, 'rgba(8, 16, 40, 0.28)');
    ctx.fillStyle = specG;
    ctx.fillRect(-R * 1.05, -R * 1.05, R * 2.1, R * 2.1);
    ctx.restore();

    // Soft Volumetric Orbiting CC0 Cloud Puffs gliding gracefully around the RPG globe!
    const cloudCol = th === 'dragon' ? '#ffd2a4' : (th === 'arcane' ? '#d4c4ff' : (th === 'demon' ? '#f6b8e0' : '#ffffff'));
    for (const cl of this.orbitClouds) {
      const clX = Math.cos(cl.angle) * (R * cl.dist);
      const clY = Math.sin(cl.angle) * (R * cl.dist * 0.45) - R * 0.14;
      this._drawVfx(ctx, cl.key, clX, clY, 64 * cl.scale * s, cloudCol, th === 'meadow' ? 0.26 : 0.20, cl.angle * 0.4, false);
    }

    ctx.restore();
  }

  _atSurface(ctx, cx, cy, r, id, fn) {
    const ang = PANEL_MAP[id]?.angle ?? -Math.PI * 0.5;
    const sq = this._popSquash(id);
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    ctx.rotate(ang + Math.PI * 0.5);
    ctx.scale(sq.sx, sq.sy);
    ctx.fillStyle = 'rgba(14, 20, 32, 0.24)';
    ctx.beginPath(); ctx.ellipse(0, 2, 18, 4.8, 0, 0, Math.PI * 2); ctx.fill();
    fn();
    ctx.restore();
  }

  _drawStructures(ctx, cx, cy, R, s, state) {
    const lv = (id) => state.levels[id] || 0;

    // 1. HOUSE -> Cottage icon -> Full Medieval Village (spr_house_max)
    if (lv('house') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'house', () => {
        const L = lv('house');
        const h = (38 + L * 12) * s;
        if (L <= 2) this._drawSpr(ctx, this.panelIcons, 'house', h * 0.88, 4 * s);
        else this._drawSpr(ctx, this.sprites, 'house_max', h, 6 * s);
        if (L >= 5) this._drawVfx(ctx, 'ring', 0, -h * 0.5, h * 1.15, '#ffe478', 0.42, 0, true);
      });
    }

    // 2. TREE -> Sapling -> Golden World Tree Yggdrasil with Rotating Life Rune Halo!
    if (lv('tree') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'tree', () => {
        const L = lv('tree');
        const h = (42 + L * 12) * s;
        if (L >= 4) {
          this._drawVfx(ctx, 'rune1', 0, -h * 0.56, h * 1.48, '#8eff98', 0.48, this.time * 0.9, true);
          this._drawVfx(ctx, 'ring', 0, -h * 0.56, h * 1.32, '#78ff8e', 0.48, 0, true);
        }
        if (L <= 2) this._drawSpr(ctx, this.panelIcons, 'tree', h * 0.88, 4 * s);
        else this._drawSpr(ctx, this.sprites, 'tree_max', h, 6 * s);
      });
    }

    // 3. CASTLE -> Stone Keep -> Grand Royal Sovereign Castle (spr_castle_max)
    if (lv('castle') > 0) {
      this._atSurface(ctx, cx, cy, R - 7 * s, 'castle', () => {
        const L = lv('castle');
        const h = (44 + L * 13) * s;
        if (L >= 5) {
          this._drawVfx(ctx, 'rune3', 0, -h * 0.92, h * 1.05, '#ffe878', 0.52, this.time * 0.8, true);
          this._drawVfx(ctx, 'flare', 0, -h * 0.92, h * 0.95, '#ffe878', 0.65, 0, true);
        }
        if (L <= 2) this._drawSpr(ctx, this.panelIcons, 'castle', h * 0.86, 4 * s);
        else this._drawSpr(ctx, this.sprites, 'castle_max', h, 6 * s);
      });
    }

    // 4. WATER -> Sparkling Azure Fountain Crest with Spray Plume
    if (lv('water') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'water', () => {
        const L = lv('water');
        const h = (34 + L * 9) * s;
        this._drawVfx(ctx, 'muzzle', 0, -h * 0.72, h * 1.1, '#68ecff', 0.52, 0, true);
        this._drawVfx(ctx, 'magic', 0, -h * 0.55, h * 1.35, '#68e8ff', 0.58, this.time * 2.4, true);
        this._drawSpr(ctx, this.panelIcons, 'water', h * 0.86, 4 * s);
      });
    }

    // 5. TOWER -> Watchtower -> Grand Arcane Star-Tower with Dual Counter-Rotating Magic Circles!
    if (lv('tower') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'tower', () => {
        const L = lv('tower');
        const h = (46 + L * 13.5) * s;
        if (L >= 3) {
          this._drawVfx(ctx, 'rune1', 0, -h * 0.94, (64 + L * 12) * s, '#7ef4ff', 0.62, this.time * 1.6, true);
          this._drawVfx(ctx, 'rune2', 0, -h * 0.94, (44 + L * 9) * s, '#d094ff', 0.68, -this.time * 2.2, true);
          this._drawVfx(ctx, 'flare', 0, -h * 0.94, (48 + L * 12) * s, '#6ef4ff', 0.72 + Math.sin(this.time * 5) * 0.15, 0, true);
        }
        if (L <= 1) this._drawSpr(ctx, this.panelIcons, 'tower', h * 0.88, 4 * s);
        else this._drawSpr(ctx, this.sprites, 'tower_max', h, 6 * s);
      });
    }

    // 6. ROCK -> Rocky Crag -> Diamond Mythril Mountain Peak (spr_rock_max)
    if (lv('rock') > 0) {
      this._atSurface(ctx, cx, cy, R - 7 * s, 'rock', () => {
        const L = lv('rock');
        const h = (40 + L * 12) * s;
        if (L >= 4) this._drawVfx(ctx, 'star', 0, -h * 0.72, h * 0.95, '#9ef4ff', 0.55, this.time * 1.4, true);
        if (L <= 2) this._drawSpr(ctx, this.panelIcons, 'rock', h * 0.84, 4 * s);
        else this._drawSpr(ctx, this.sprites, 'rock_max', h, 6 * s);
      });
    }

    // 7. CHEST -> Wooden Chest -> Open Golden Excalibur Vault (spr_chest_max)
    if (lv('chest') > 0) {
      this._atSurface(ctx, cx, cy, R - 5 * s, 'chest', () => {
        const L = lv('chest');
        const h = (36 + L * 12) * s;
        if (L >= 3 || state.flags.excaliburDrawn) {
          this._drawVfx(ctx, 'ring', 0, -h * 0.55, h * 1.5, '#ffe052', 0.55, 0, true);
          this._drawVfx(ctx, 'flare', 4 * s, -h * 0.78, h * 1.15, '#fff4a0', 0.68, 0, true);
          this._drawSpr(ctx, this.sprites, 'chest_max', h, 5 * s);
        } else {
          this._drawSpr(ctx, this.panelIcons, 'chest', h * 0.88, 4 * s);
        }
      });
    }

    // 8. STAIRS -> Dark Subterranean Pit -> Towering Demon King Dread Citadel (spr_demon_citadel)
    if (lv('stairs') > 0) {
      this._atSurface(ctx, cx, cy, R - 6 * s, 'stairs', () => {
        const L = lv('stairs');
        if (L >= 3 || state.flags.demonCitadelRisen) {
          const h = (52 + L * 13) * s;
          const friendly = state.rpg.demonState === 'befriended';
          this._drawVfx(ctx, 'ring', 0, -h * 0.55, h * 1.45, friendly ? '#ffd864' : '#c838ff', 0.54, 0, true);
          this._drawSpr(ctx, this.sprites, 'demon_citadel', h, 6 * s);
        } else {
          this._drawSpr(ctx, this.panelIcons, 'stairs', (36 + L * 8) * s, 4 * s);
        }
      });
    }
  }

  // ==========================================================================
  // LIVE ARTICULATED EYEZMAZE RPG PUPPETS (Hero, Wizard, Fairy, Slime, Dragon, Demon King)
  // ==========================================================================
  _drawRpgActors(ctx, cx, cy, R, s, state) {
    // 1. Sailing Galleon Ship cruising the Sacred River!
    if (state.flags.galleonSailing) {
      const ga = -this.time * 0.34 + 1.15;
      const gr = R + 14 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(ga) * gr, cy + Math.sin(ga) * gr);
      ctx.rotate(ga + Math.PI * 0.5);
      const rock = Math.sin(this.time * 3.8) * 0.08;
      ctx.rotate(rock);
      this._drawSpr(ctx, this.sprites, 'galleon', 62 * s, 4 * s);
      ctx.restore();
    }

    // 2. Bouncy Sky-Blue Slime near Dungeon Stairs
    if (state.rpg.slimeAlive && state.levels.stairs > 0) {
      const ang = PANEL_MAP.stairs.angle - 0.25 + Math.sin(this.time * 2.5) * 0.08;
      const hop = Math.abs(Math.sin(this.time * 7.5)) * 7 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * (R + 2 * s + hop), cy + Math.sin(ang) * (R + 2 * s + hop));
      ctx.rotate(ang + Math.PI * 0.5);
      this._drawSlime(ctx, s);
      ctx.restore();
    }

    // 3. Red Dragon (Awake above Mountain) OR Bonded Golden Sky Dragon (Orbiting!)
    if (state.rpg.dragonState === 'awake' || state.rpg.dragonState === 'tamed') {
      const tamed = state.rpg.dragonState === 'tamed';
      const dAng = tamed ? (this.time * 0.55 - 0.85) : (PANEL_MAP.rock.angle + Math.sin(this.time * 2.2) * 0.06);
      const dR = R + (tamed ? 62 : 76) * s + Math.sin(this.time * 4.2) * 6 * s;
      ctx.save();
      ctx.translate(cx + Math.cos(dAng) * dR, cy + Math.sin(dAng) * dR);
      ctx.rotate(dAng + Math.PI * 0.5);
      this._drawDragon(ctx, s, tamed);
      ctx.restore();
    }

    // 4. Horned Demon King Boss (above Demon Citadel — Awakened or Befriended Festival Crown!)
    if (state.rpg.demonState === 'awakened' || state.rpg.demonState === 'befriended') {
      const friendly = state.rpg.demonState === 'befriended';
      const ang = PANEL_MAP.stairs.angle + (friendly ? 0.22 : 0);
      const hover = Math.sin(this.time * 3.6) * 5 * s;
      const r = R + (friendly ? 34 : 92) * s + hover;
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      ctx.rotate(ang + Math.PI * 0.5);
      this._drawDemonKing(ctx, s, friendly);
      ctx.restore();
    }

    // 5. Evolving Hero + Party Companions (Wizard & Fairy) patrolling the world!
    if (state.placed.length > 0) {
      const bounceDist = this.heroBounceOff > 0 ? Math.sin((1 - this.heroBounceOff / 1.6) * Math.PI) * 115 * s : 0;
      const celebrate = Boolean(state.flags.ending && state.flags.ending !== 'hero_defeat');
      const hop = Math.abs(Math.sin(this.time * (celebrate ? 9.5 : 7))) * (celebrate ? 9 : 4.5) * s;
      const hr = R + 2 * s + hop + bounceDist;
      ctx.save();
      ctx.translate(cx + Math.cos(this.heroAngle) * hr, cy + Math.sin(this.heroAngle) * hr);
      ctx.rotate(this.heroAngle + Math.PI * 0.5 + (this.heroBounceOff > 0 ? this.time * 14 : 0));
      this._drawHero(ctx, s, state.rpg.heroGear, this.heroAttackTimer > 0 || celebrate);
      ctx.restore();

      // Wizard Companion trailing behind Hero
      if (state.rpg.party.mage) {
        const ma = this.heroAngle - 0.24;
        const mhop = Math.abs(Math.sin(this.time * 6.8 + 1.1)) * 4 * s;
        ctx.save();
        ctx.translate(cx + Math.cos(ma) * (R + 2 * s + mhop), cy + Math.sin(ma) * (R + 2 * s + mhop));
        ctx.rotate(ma + Math.PI * 0.5);
        this._drawMage(ctx, s);
        ctx.restore();
      }

      // Luminous Forest Fairy fluttering above Hero's shoulder
      if (state.rpg.party.fairy) {
        const fa = this.heroAngle - 0.12 + Math.sin(this.time * 4) * 0.05;
        const fr = R + 36 * s + Math.cos(this.time * 5.2) * 5 * s;
        const fx = cx + Math.cos(fa) * fr, fy = cy + Math.sin(fa) * fr;
        this._drawVfx(ctx, 'magic', fx, fy, 32 * s, '#98ffb8', 0.85, this.time * 3, true);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.fillStyle = '#fffdf0'; ctx.strokeStyle = '#48a864'; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.arc(0, 0, 5.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const wf = Math.sin(this.time * 24) * 0.4;
        ctx.fillStyle = 'rgba(180, 255, 224, 0.82)';
        ctx.beginPath(); ctx.ellipse(-7 * s, -2 * s, 6 * s, 3 * s, -0.5 + wf, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(7 * s, -2 * s, 6 * s, 3 * s, 0.5 - wf, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  _drawHero(ctx, s, gear, swinging) {
    const isGold = gear === 'paladin' || gear === 'dragon_lord' || gear === 'archmage' || gear === 'diplomat';
    const isKnight = gear === 'knight' || isGold;
    const ink = '#362216';
    const sw = swinging ? Math.sin(this.time * 18) * 0.55 - 0.35 : Math.sin(this.time * 6) * 0.12;

    // Flowing Heroic Cape (behind body)
    if (isKnight) {
      const wave = Math.sin(this.time * 10) * 3.5 * s;
      ctx.fillStyle = gear === 'archmage' ? '#6d48ff' : (gear === 'dragon_lord' ? '#ff6420' : '#e02d3c');
      ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-4 * s, -22 * s);
      ctx.quadraticCurveTo(-18 * s, -15 * s + wave, -21 * s, -4 * s + wave * 0.6);
      ctx.lineTo(-7 * s, -7 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Little bouncing feet
    const step = Math.sin(this.time * 14) * 2.4 * s;
    ctx.fillStyle = isGold ? '#d4961a' : '#6c4828';
    ctx.strokeStyle = ink; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(-4.5 * s + step, -3 * s, 4.2 * s, 2.8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4.5 * s - step, -3 * s, 4.2 * s, 2.8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cute EYEZMAZE White Onky Body / Armor Tunic
    ctx.fillStyle = isGold ? '#ffe374' : (isKnight ? '#dce8f6' : '#fffdf6');
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.ellipse(0, -14 * s, 10.5 * s, 11.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Blue Novice Tunic or Gold Breastplate Stripe
    ctx.fillStyle = isGold ? '#f59e0b' : (isKnight ? '#3282d6' : '#3a98e8');
    ctx.beginPath(); ctx.roundRect(-8.5 * s, -15 * s, 17 * s, 9 * s, 4 * s); ctx.fill(); ctx.stroke();

    // Cute Head
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath(); ctx.arc(0, -25 * s, 9.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eyes & Rosy Cheeks
    ctx.fillStyle = '#1e1612';
    ctx.beginPath(); ctx.arc(-2.5 * s, -25.5 * s, 1.7 * s, 0, Math.PI * 2); ctx.arc(4.2 * s, -25.5 * s, 1.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 130, 140, 0.55)';
    ctx.beginPath(); ctx.arc(-5.5 * s, -23 * s, 2 * s, 0, Math.PI * 2); ctx.arc(6.5 * s, -23 * s, 2 * s, 0, Math.PI * 2); ctx.fill();

    // Headgear (Bandana / Silver Helm / Golden Winged Paladin Crown / Wizard Hat)
    if (gear === 'archmage') {
      ctx.fillStyle = '#4828b8'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.moveTo(-12 * s, -31 * s); ctx.lineTo(12 * s, -31 * s); ctx.lineTo(0, -48 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (isGold) {
      ctx.fillStyle = '#ffd238'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, -27 * s, 10 * s, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden Paladin Wing Plume
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath(); ctx.moveTo(-8 * s, -31 * s); ctx.lineTo(-16 * s, -38 * s); ctx.lineTo(-6 * s, -36 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (isKnight) {
      ctx.fillStyle = '#c8d8ec'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, -27 * s, 10 * s, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = '#e04242'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(-8.5 * s, -29 * s); ctx.lineTo(8.5 * s, -29 * s); ctx.stroke();
    }

    // Weapon Arm (Wooden Sword -> Steel Blade -> Radiant Holy Excalibur!)
    ctx.save();
    ctx.translate(9 * s, -15 * s);
    ctx.rotate(sw);
    if (isGold) {
      this._drawVfx(ctx, 'flare', 4 * s, -18 * s, 38 * s, gear === 'archmage' ? '#9278ff' : '#fff078', 0.78, 0, true);
    }
    ctx.fillStyle = isGold ? '#fff8cc' : (isKnight ? '#e2eef8' : '#b88248');
    ctx.strokeStyle = ink; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-2.2 * s, 0); ctx.lineTo(2.2 * s, 0);
    ctx.lineTo(2.5 * s, -(isGold ? 24 : 16) * s);
    ctx.lineTo(0, -(isGold ? 30 : 20) * s);
    ctx.lineTo(-2.5 * s, -(isGold ? 24 : 16) * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Crossguard
    ctx.fillStyle = isGold ? '#f59e0b' : '#8a6234';
    ctx.fillRect(-5.5 * s, -2 * s, 11 * s, 3.2 * s);
    ctx.restore();

    // Shield on Left Arm
    ctx.fillStyle = isGold ? '#ffd648' : (isKnight ? '#4298e8' : '#b47842');
    ctx.strokeStyle = ink; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.roundRect(-14 * s, -18 * s, 9 * s, 12 * s, 4 * s); ctx.fill(); ctx.stroke();
  }

  _drawMage(ctx, s) {
    const ink = '#321e28';
    // Robe
    ctx.fillStyle = '#3c4ec8'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.moveTo(-9 * s, -2 * s); ctx.lineTo(9 * s, -2 * s); ctx.lineTo(6 * s, -19 * s); ctx.lineTo(-6 * s, -19 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Face
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath(); ctx.arc(0, -22 * s, 7.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a1418';
    ctx.beginPath(); ctx.arc(-2 * s, -22 * s, 1.4 * s, 0, Math.PI * 2); ctx.arc(3 * s, -22 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    // Pointed Starry Wizard Hat
    ctx.fillStyle = '#2836a8';
    ctx.beginPath(); ctx.moveTo(-12 * s, -27 * s); ctx.lineTo(12 * s, -27 * s); ctx.lineTo(-2 * s, -44 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Crystal Staff
    ctx.strokeStyle = '#8c5624'; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(9 * s, -2 * s); ctx.lineTo(11 * s, -32 * s); ctx.stroke();
    this._drawVfx(ctx, 'flare', 11 * s, -34 * s, 26 * s, '#6ef2ff', 0.85, 0, true);
    ctx.fillStyle = '#78f4ff'; ctx.beginPath(); ctx.arc(11 * s, -34 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
  }

  _drawSlime(ctx, s) {
    const sq = 1 + Math.sin(this.time * 7.5) * 0.12;
    ctx.save();
    ctx.scale(2 - sq, sq);
    const g = ctx.createRadialGradient(-4 * s, -13 * s, 2 * s, 0, -9 * s, 14 * s);
    g.addColorStop(0, '#c2f6ff'); g.addColorStop(0.55, '#42b8f5'); g.addColorStop(1, '#1a74c8');
    ctx.fillStyle = g; ctx.strokeStyle = '#14447a'; ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.moveTo(-12 * s, -2 * s);
    ctx.quadraticCurveTo(-13 * s, -14 * s, 0, -20 * s);
    ctx.quadraticCurveTo(13 * s, -14 * s, 12 * s, -2 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#142030';
    ctx.beginPath(); ctx.arc(-3.5 * s, -9 * s, 1.8 * s, 0, Math.PI * 2); ctx.arc(3.5 * s, -9 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-5 * s, -14 * s, 3 * s, 1.6 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _drawDragon(ctx, s, tamed) {
    const ink = '#3c1810';
    const flap = Math.sin(this.time * 10.5) * 0.44;
    const bodyCol = tamed ? '#ffae1a' : '#df2e24';
    const bellyCol = tamed ? '#fff3a8' : '#ffbe58';
    const wingCol = tamed ? '#ffdc58' : '#ff6824';

    ctx.save();
    ctx.scale(1.38, 1.38);
    this._drawVfx(ctx, 'ring', 0, -18 * s, 108 * s, tamed ? '#ffd850' : '#ff6820', 0.52, 0, true);

    // Sweeping Fire-Tipped Tail
    const tailWag = Math.sin(this.time * 9) * 5 * s;
    ctx.strokeStyle = ink; ctx.lineWidth = 5.5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.quadraticCurveTo(-14 * s, 6 * s + tailWag, -24 * s, -2 * s + tailWag); ctx.stroke();
    ctx.strokeStyle = bodyCol; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.quadraticCurveTo(-14 * s, 6 * s + tailWag, -24 * s, -2 * s + tailWag); ctx.stroke();
    this._drawVfx(ctx, 'fire', -26 * s, -3 * s + tailWag, 22 * s, tamed ? '#ffe468' : '#ff7028', 0.85, 0, true);

    // Sculpted Serrated Flapping Dragon Wings
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 7 * s, -20 * s);
      ctx.rotate(dir * (-0.32 + flap));
      ctx.fillStyle = wingCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * 34 * s, -20 * s);
      ctx.quadraticCurveTo(dir * 27 * s, -4 * s, dir * 24 * s, 4 * s);
      ctx.quadraticCurveTo(dir * 16 * s, 0, dir * 13 * s, 9 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Dragon Body & Segmented Golden Belly
    ctx.fillStyle = bodyCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.ellipse(0, -15 * s, 14 * s, 12.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = bellyCol;
    ctx.beginPath(); ctx.ellipse(1 * s, -12 * s, 8.5 * s, 7.5 * s, 0, 0, Math.PI * 2); ctx.fill();

    // Expressive Dragon Head, Snout & Curved Royal Horns
    ctx.fillStyle = bodyCol;
    ctx.beginPath(); ctx.ellipse(5 * s, -28 * s, 12 * s, 9 * s, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff0a4';
    ctx.beginPath(); ctx.moveTo(-2 * s, -35 * s); ctx.lineTo(-10 * s, -47 * s); ctx.lineTo(3 * s, -36 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5 * s, -36 * s); ctx.lineTo(2 * s, -48 * s); ctx.lineTo(10 * s, -35 * s); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Noble Glowing Eyes
    ctx.fillStyle = tamed ? '#ffffff' : '#fff048';
    ctx.beginPath(); ctx.arc(9 * s, -29 * s, 2.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#24140a';
    ctx.beginPath(); ctx.arc(9.8 * s, -29 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();

    // Fiery Breath Cone
    if (Math.sin(this.time * 4.5) > 0.15) {
      this._drawVfx(ctx, 'fire', 28 * s, -26 * s, 44 * s, tamed ? '#ffe058' : '#ff6820', 0.88, 0.25, true);
    }
    ctx.restore();
  }

  _drawDemonKing(ctx, s, friendly) {
    const ink = '#1a0a24';
    const capeWave = Math.sin(this.time * 7) * 5 * s;

    this._drawVfx(ctx, 'ring', 0, -24 * s, 118 * s, friendly ? '#ffe066' : '#c838ff', 0.52, 0, true);

    // Royal Purple Cape
    ctx.fillStyle = friendly ? '#b82874' : '#4a1878';
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(-16 * s, -32 * s);
    ctx.lineTo(-26 * s + capeWave * 0.4, 2 * s);
    ctx.lineTo(26 * s + capeWave * 0.4, 2 * s);
    ctx.lineTo(16 * s, -32 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Obsidian Armored Torso
    ctx.fillStyle = '#2c1842';
    ctx.beginPath(); ctx.ellipse(0, -18 * s, 15 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d43478';
    ctx.beginPath(); ctx.moveTo(-7 * s, -24 * s); ctx.lineTo(7 * s, -24 * s); ctx.lineTo(0, -10 * s); ctx.closePath(); ctx.fill();

    // Head & Curved Obsidian Demon Horns
    ctx.fillStyle = '#382052';
    ctx.beginPath(); ctx.arc(0, -36 * s, 12.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c102a';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 7 * s, -44 * s);
      ctx.quadraticCurveTo(dir * 22 * s, -54 * s, dir * 16 * s, -64 * s);
      ctx.quadraticCurveTo(dir * 13 * s, -52 * s, dir * 3 * s, -46 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing Yellow Eyes (or Happy Festival Smile!)
    if (friendly) {
      ctx.fillStyle = '#ffe866';
      ctx.beginPath(); ctx.arc(-4.5 * s, -36 * s, 2.2 * s, 0, Math.PI * 2); ctx.arc(4.5 * s, -36 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd278'; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(0, -33 * s, 4.5 * s, 0.2, Math.PI - 0.2); ctx.stroke();
      // Golden Festival Crown!
      ctx.fillStyle = '#ffd838'; ctx.strokeStyle = ink; ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-8 * s, -47 * s); ctx.lineTo(-9 * s, -57 * s); ctx.lineTo(-3 * s, -52 * s);
      ctx.lineTo(0, -59 * s); ctx.lineTo(3 * s, -52 * s); ctx.lineTo(9 * s, -57 * s); ctx.lineTo(8 * s, -47 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffe838';
      ctx.beginPath(); ctx.ellipse(-4.5 * s, -36 * s, 3.2 * s, 2 * s, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.5 * s, -36 * s, 3.2 * s, 2 * s, -0.25, 0, Math.PI * 2); ctx.fill();
      // Crackling Crimson Magic Trident
      ctx.strokeStyle = '#ff3878'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(18 * s, -2 * s); ctx.lineTo(18 * s, -54 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12 * s, -46 * s); ctx.lineTo(12 * s, -56 * s); ctx.moveTo(24 * s, -46 * s); ctx.lineTo(24 * s, -56 * s); ctx.stroke();
      this._drawVfx(ctx, 'spark', 18 * s, -54 * s, 36 * s, '#ff4898', 0.85, this.time * 5, true);
    }
  }

  _drawFxOverlay(ctx, s) {
    const { cx, cy } = this.getPlanetGeom();

    // 1. Shockwaves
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

    // 2. Blazing CC0 HD Crescent JRPG Sword Slash Cross-Arcs!
    for (const sl of this.slashes) {
      const r = Math.max(0, sl.life / sl.maxLife);
      this._drawVfx(ctx, 'slash', sl.x, sl.y, (135 + (1 - r) * 65) * s, sl.color, r, sl.rot, true);
      this._drawVfx(ctx, 'slash2', sl.x, sl.y, (115 + (1 - r) * 45) * s, '#ffffff', r * 0.9, sl.rot + 0.25, true);
    }

    // 2B. TRUE 9-Frame Animated CC0 Cartoon Explosions!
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

    // 2C. Crisp CC0 Kenney Vector Comic Emote Speech Bubbles!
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

    // 3. Flying Panel Icons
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
        ctx.save(); ctx.translate(x, y); ctx.rotate((1 - p) * 0.45);
        ctx.drawImage(im, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
    }

    // 4. Fusion & Judgment Beams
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
      this._drawVfx(ctx, 'flare', p2.x, p2.y, 138 * s * ratio, b.color, ratio, 0, true);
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

    // 6. All Kenney CC0 Particle Sprites
    for (const pt of this.particles) {
      const r = Math.max(0, pt.life / pt.maxLife);
      this._drawVfx(ctx, pt.vfx, pt.x, pt.y, pt.size * (0.45 + r * 0.55), pt.color, pt.alpha * r, pt.rot, pt.additive);
    }

    // 7. Critical RPG Damage Numbers (9999!! CRITICAL!)
    ctx.font = `900 ${Math.round(24 * s)}px "Fredoka", "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5 * s;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(40, 10, 8, 0.94)';
    for (const d of this.damageNums) {
      ctx.globalAlpha = Math.min(1, d.life / 0.5);
      ctx.strokeText(d.text, d.x, d.y);
      ctx.fillStyle = d.color;
      ctx.fillText(d.text, d.x, d.y);
    }

    // 8. Zero-Overlap Radially Anchored Popups with Automatic Stagger
    ctx.font = `900 ${Math.round(15 * s)}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4 * s;
    ctx.strokeStyle = 'rgba(20, 18, 28, 0.92)';
    const minPopupY = this.banner ? this.H * 0.215 : 36 * s;
    const placedPopups = [];
    for (const pop of this.popups) {
      const pos = this.getAnchorPos(pop.panelId, (42 + pop.rise) * s);
      const px = Math.max(82 * s, Math.min(this.W - 82 * s, pos.x));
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
    if (this.letterbox > 0.02) {
      const barH = Math.round(H * 0.055 * this.letterbox);
      ctx.fillStyle = `rgba(10, 14, 24, ${(0.72 * this.letterbox).toFixed(2)})`;
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
    }

    if (this.banner) {
      const b = this.banner;
      const prog = 1 - Math.max(0, b.life / b.maxLife);
      const fadeIn = Math.min(1, prog * 6);
      const fadeOut = Math.min(1, b.life * 2.5);
      const alpha = fadeIn * fadeOut;
      const slide = (1 - fadeIn) * 26 * s;
      const by = H * 0.105 + slide;
      const bw = Math.min(W * 0.74, 640 * s);
      const bh = 58 * s;

      ctx.save();
      ctx.globalAlpha = alpha;
      const bg = ctx.createLinearGradient(W * 0.5 - bw * 0.5, by, W * 0.5 + bw * 0.5, by);
      bg.addColorStop(0, 'rgba(14, 20, 38, 0)');
      bg.addColorStop(0.16, 'rgba(14, 20, 38, 0.84)');
      bg.addColorStop(0.84, 'rgba(14, 20, 38, 0.84)');
      bg.addColorStop(1, 'rgba(14, 20, 38, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(W * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh);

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
